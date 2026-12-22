# Shared settings for the RunPod render scripts (sourced, not run).
_kit=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
# CLAWD_RUNPOD_API_KEY overrides RUNPOD_API_KEY: the RunPod account that pays for the pods.
RP_KEY=${CLAWD_RUNPOD_API_KEY:-${RUNPOD_API_KEY:-}}
[ -n "$RP_KEY" ] || { echo "runpod: set RUNPOD_API_KEY (or CLAWD_RUNPOD_API_KEY)" >&2; exit 1; }
RP_TEMPLATE_NAME=clawd-render
# CLAWD_POD_NAME / CLAWD_STATE_DIR give a crew its own pod instead of the machine's shared one.
RP_POD_NAME=${CLAWD_POD_NAME:-clawd-render-$(hostname -s)}
# Cheapest first; all of them run WebGL fine. The pod gets the first one in stock.
RP_GPUS=${RP_GPUS:-'"NVIDIA RTX A4000","NVIDIA RTX A4500","NVIDIA RTX 2000 Ada Generation","NVIDIA RTX A5000","NVIDIA RTX 4000 Ada Generation","NVIDIA L4","NVIDIA A40"'}
# The pod terminates itself after this long without a render, or this long after boot (the boot script's watchdog).
IDLE_MINUTES=${IDLE_MINUTES:-20}
MAX_HOURS=${MAX_HOURS:-4}
# One folder on the pod per local checkout, like the mats scripts.
REMOTE_DIR=/root/clawd-render/$(basename "$(dirname "$_kit")")-$(printf '%s' "$_kit" | md5sum | cut -c1-8)
STATE_DIR=${CLAWD_STATE_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/clawd-render}
mkdir -p "$STATE_DIR"
# stop refuses while another checkout rendered on the pod within this many minutes (or is rendering now)
ACTIVE_MINUTES=${ACTIVE_MINUTES:-30}
POD_STATE=$STATE_DIR/runpod_pod
# ssh's ControlPath socket (cm-<40 hex>.<16 random>) must fit a Unix socket path (< 108 chars): a long STATE_DIR made
# every ssh fail silently ("no ssh after 15 min"), so put the sockets elsewhere then.
CM_DIR=$STATE_DIR; [ $((${#STATE_DIR} + 60)) -lt 104 ] || CM_DIR=${XDG_RUNTIME_DIR:-/tmp}

# rp METHOD PATH [JSON]: RunPod REST API v1; prints the response body, fails on HTTP errors. When rest.runpod.io doesn't
# resolve (NXDOMAIN everywhere on 2026-12-22), the same calls go through GraphQL (rp_gql) and answer in REST's shape.
[ -n "${RP_VIA:-}" ] || { getent hosts rest.runpod.io >/dev/null && RP_VIA=rest || RP_VIA=gql; }
rp() {
  if [ "$RP_VIA" = gql ]; then rp_gql "$@"; return; fi
  curl -sS --fail-with-body --max-time 60 -X "$1" "https://rest.runpod.io/v1$2" \
    -H "Authorization: Bearer $RP_KEY" -H 'Content-Type: application/json' ${3:+--data "$3"}
}
gql() {   # gql QUERY [VARIABLES]: prints .data, fails on GraphQL errors
  local out
  out=$(jq -n --arg q "$1" --argjson v "${2:-null}" '{query: $q, variables: $v}' | curl -sS --max-time 60 https://api.runpod.io/graphql \
    -H "Authorization: Bearer $RP_KEY" -H 'Content-Type: application/json' --data @-) || return 1
  if [ "$(jq 'has("errors")' <<<"$out")" = true ]; then jq -c .errors <<<"$out" >&2; return 1; fi
  jq .data <<<"$out"
}
rp_gql() {
  local F='id name desiredStatus costPerHr lastStartedAt machine { gpuDisplayName } runtime { ports { ip isIpPublic privatePort publicPort } }'
  local shape='{id, name, desiredStatus, costPerHr, lastStartedAt, machine: {gpuTypeId: .machine.gpuDisplayName}} +
    ([.runtime.ports[]? | select(.isIpPublic and .privatePort == 22)][0] // {} | {publicIp: .ip, portMappings: {"22": .publicPort}})'
  local id=${2#/pods/}; id=${id%%\?*}
  case "$1 $2" in
    "GET /pods?name="*) gql "query { myself { pods { $F } } }" | jq --arg n "${2#*name=}" "[.myself.pods[] | select(.name == \$n) | $shape]" ;;
    "GET /pods/"*) gql "query(\$i: PodFilter) { pod(input: \$i) { $F } }" "{\"i\": {\"podId\": \"$id\"}}" | jq "if .pod then .pod | $shape else {} end" ;;
    "DELETE /pods/"*) gql 'mutation($i: PodTerminateInput!) { podTerminate(input: $i) }' "{\"i\": {\"podId\": \"$id\"}}" ;;
    "GET /templates") gql 'query { myself { podTemplates { id name } } }' | jq '.myself.podTemplates' ;;
    "POST /pods") local g input out err="" # GraphQL takes one GPU type per call: try them in order
      while read -r g; do
        input=$(jq --arg g "$g" '{i: {cloudType, gpuCount, gpuTypeId: $g, name, templateId, containerDiskInGb, volumeInGb, ports: (.ports | join(",")), minVcpuCount: .minVCPUPerGPU, minMemoryInGb: .minRAMPerGPU, supportPublicIp: true, env: [.env | to_entries[]]}}' <<<"$3")
        if out=$(gql "mutation(\$i: PodFindAndDeployOnDemandInput) { podFindAndDeployOnDemand(input: \$i) { $F } }" "$input" 2>&1) && [ "$(jq -r '.podFindAndDeployOnDemand.id // empty' <<<"$out")" ]; then
          jq ".podFindAndDeployOnDemand | $shape" <<<"$out"; return 0; fi
        err+="$g: $out"$'\n'
      done < <(jq -r '.gpuTypeIds[]' <<<"$3")
      echo "$err" >&2; return 1 ;;
    *) echo "rp_gql: no GraphQL version of $1 $2" >&2; return 1 ;;
  esac
}
# rp_account: "email ($balance)" of the account the key bills.
rp_account() {
  curl -sS --max-time 30 https://api.runpod.io/graphql -H "Authorization: Bearer $RP_KEY" -H 'Content-Type: application/json' \
    --data '{"query":"query { myself { email clientBalance } }"}' | jq -r '.data.myself | "\(.email) ($\(.clientBalance | . * 100 | round / 100))"'
}
# pod_ssh PORT: the ssh command for the pod (the host goes after it). A new pod gets a fresh known_hosts file.
pod_ssh() {
  echo "ssh -p $1 -l root -o BatchMode=yes -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new" \
    "-o UserKnownHostsFile=$STATE_DIR/runpod_known_hosts -o ControlMaster=auto -o ControlPath=$CM_DIR/cm-%C -o ControlPersist=10m"
}
