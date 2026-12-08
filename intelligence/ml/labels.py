"""The model's output classes, in the exact order of its seven outputs.

Behavior-sensitive: output i of the model means CLASS_LABELS[i]. Reordering
silently relabels every prediction. It must equal models/manifest.json and
V1's CLASS_NAMES (checked in tests/regression/ml/).
"""

CLASS_LABELS: tuple[str, ...] = ("akiec", "bcc", "bkl", "df", "mel", "nv", "vasc")
