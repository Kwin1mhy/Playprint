#!/bin/bash
# แบ่งโมเดลให้ 4 โพรเซสตรวจพร้อมกัน
cd "$(dirname "$0")/.."; for i in 0 1 2 3; do SHARD=$i node test/check.mjs "$@" > /tmp/chk$i 2>&1 & done; wait; cat /tmp/chk[0-3]
