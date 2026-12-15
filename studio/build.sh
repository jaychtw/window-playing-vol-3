set -e
"${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" -b --python-exit-code 1 -P studio/kits.py
python3 studio/pack.py
