import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

# ── Couleurs ──────────────────────────────────────────────────────────────────
BG       = "#0a0e1a"
PANEL    = "#0f1729"
NEON     = "#39ff14"
CYAN     = "#00d9ff"
ORANGE   = "#ff9500"
WHITE    = "#ffffff"
GRAY     = "#cbd5e1"
BORDER   = "#39ff14"

fig, ax = plt.subplots(figsize=(22, 11))
fig.patch.set_facecolor(BG)
ax.set_facecolor(BG)
ax.set_xlim(0, 22)
ax.set_ylim(0, 11)
ax.axis('off')

# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────
def box(x, y, w, h, color=NEON, alpha=0.15, lw=1.5, radius=0.18):
    rect = FancyBboxPatch((x, y), w, h,
                          boxstyle=f"round,pad=0,rounding_size={radius}",
                          linewidth=lw, edgecolor=color,
                          facecolor=color, alpha=alpha)
    ax.add_patch(rect)
    # border only
    border = FancyBboxPatch((x, y), w, h,
                             boxstyle=f"round,pad=0,rounding_size={radius}",
                             linewidth=lw, edgecolor=color,
                             facecolor='none')
    ax.add_patch(border)

def label(x, y, text, color=NEON, size=8, bold=False, ha='center', va='center'):
    weight = 'bold' if bold else 'normal'
    ax.text(x, y, text, color=color, fontsize=size, fontweight=weight,
            ha=ha, va=va, fontfamily='monospace')

def section_title(x, y, text, color=GRAY, size=7):
    ax.text(x, y, text, color=color, fontsize=size, ha='left', va='bottom',
            fontfamily='monospace', style='italic')

def arrow(x1, y1, x2, y2, color=NEON, lw=1.5):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color=color, lw=lw))

# ─────────────────────────────────────────────────────────────────────────────
# 1. CLIENT
# ─────────────────────────────────────────────────────────────────────────────
box(0.3, 2.5, 2.4, 6, color=NEON, alpha=0.08, lw=1.2)
section_title(0.4, 8.55, "Client")
for i, lbl in enumerate(["USER", "DEVICE", "BROWSER"]):
    yi = 7.5 - i * 1.5
    box(0.55, yi - 0.45, 1.9, 0.9, alpha=0.2)
    label(1.5, yi, lbl, size=9, bold=True)

# ─────────────────────────────────────────────────────────────────────────────
# 2. WEB SERVER (React)
# ─────────────────────────────────────────────────────────────────────────────
box(3.2, 2.5, 2.6, 6, color=NEON, alpha=0.08, lw=1.2)
section_title(3.3, 8.55, "Web Server")
box(3.45, 4.6, 2.15, 2.0, alpha=0.2)
label(4.52, 5.85, "React 19", size=10, bold=True)
label(4.52, 5.45, "frontend", size=8, color=GRAY)
label(4.52, 5.05, "(front_end/)", size=7, color=GRAY)

# ─────────────────────────────────────────────────────────────────────────────
# 3. APPLICATION SERVER
# ─────────────────────────────────────────────────────────────────────────────
box(6.4, 1.2, 11.0, 8.5, color=NEON, alpha=0.06, lw=1.5)
section_title(6.5, 9.75, "Application Server  —  Flask + Flask-RESTX (Python)")

# API Layer
box(6.7, 2.0, 2.3, 7.0, color=CYAN, alpha=0.12, lw=1.3)
section_title(6.8, 9.05, "API Layer", color=CYAN)
for i, r in enumerate(["auth", "audit", "admin", "user", "protected"]):
    yi = 8.3 - i * 1.2
    box(6.85, yi - 0.38, 1.95, 0.75, color=CYAN, alpha=0.2, lw=1)
    label(7.82, yi, r, color=CYAN, size=8, bold=True)

label(7.82, 2.35, "JWT + Rate Limiter", color=CYAN, size=7)

# Facade
box(9.5, 5.8, 2.2, 2.8, color=NEON, alpha=0.18, lw=1.5)
label(10.6, 7.45, "Facade", size=11, bold=True)
label(10.6, 7.05, "(facade.py)", size=7.5, color=GRAY)
label(10.6, 6.6, "Orchestrateur central", size=7, color=GRAY)

# Services grid
services = [
    ("ContentScraper",   9.5,  4.6),
    ("WebCrawler",       12.0, 4.6),
    ("ExtractionDocs",   14.5, 4.6),
    ("NLPPreprocessor",  9.5,  3.1),
    ("SemanticMatcher",  12.0, 3.1),
    ("PromptGenerator",  14.5, 3.1),
    ("PerplexityAuditor",9.5,  1.6),
    ("RGPDUpdater",      12.0, 1.6),
    ("SSLExtractor",     14.5, 1.6),
]
for name, sx, sy in services:
    col = ORANGE if name == "PerplexityAuditor" else NEON
    box(sx, sy - 0.38, 2.2, 0.9, color=col, alpha=0.2, lw=1)
    label(sx + 1.1, sy, name, color=col, size=7.5, bold=(name=="PerplexityAuditor"))

# ─────────────────────────────────────────────────────────────────────────────
# 4. EXTERNAL API
# ─────────────────────────────────────────────────────────────────────────────
box(17.8, 5.0, 2.5, 2.5, color=ORANGE, alpha=0.15, lw=1.5)
section_title(17.9, 7.55, "External API", color=ORANGE)
label(19.05, 6.5, "Perplexity", color=ORANGE, size=10, bold=True)
label(19.05, 6.1, "AI API", color=ORANGE, size=8)

# ─────────────────────────────────────────────────────────────────────────────
# 5. DATABASE
# ─────────────────────────────────────────────────────────────────────────────
box(17.8, 1.2, 2.5, 3.5, color=NEON, alpha=0.12, lw=1.5)
section_title(17.9, 4.75, "Database", color=GRAY)
box(18.0, 2.5, 2.1, 1.6, alpha=0.2)
label(19.05, 3.45, "PostgreSQL", size=9.5, bold=True)
label(19.05, 3.05, "(SQLAlchemy)", size=7.5, color=GRAY)
label(19.05, 2.0, "User  |  Audit", size=8, color=GRAY)
label(19.05, 1.6, "models", size=7.5, color=GRAY)

# ─────────────────────────────────────────────────────────────────────────────
# ARROWS
# ─────────────────────────────────────────────────────────────────────────────
# Client → React
arrow(2.7, 5.5, 3.2, 5.5)
# React → API Layer
arrow(5.8, 5.5, 6.7, 5.5)
# API Layer → Facade
arrow(9.0, 7.2, 9.5, 7.2, color=CYAN)
# Facade → Services (représentatif)
for sy in [4.6, 3.1]:
    arrow(10.6, 5.8, 10.6, sy + 0.5, color=NEON, lw=1.2)
arrow(10.6, 5.8, 12.0+1.1, 4.6+0.5, color=NEON, lw=1.0)
arrow(10.6, 5.8, 14.5+1.1, 4.6+0.5, color=NEON, lw=1.0)
# PerplexityAuditor → External API
arrow(9.5+2.2, 1.6+0.45, 17.8, 6.1, color=ORANGE, lw=1.5)
# App Server → DB
arrow(17.4, 3.5, 17.8, 3.5, color=NEON, lw=1.5)
# API Layer → DB (audit direct)
ax.annotate('', xy=(17.8, 2.8), xytext=(17.4, 2.8),
            arrowprops=dict(arrowstyle='->', color=NEON, lw=1.2))

# ─────────────────────────────────────────────────────────────────────────────
# TITLE
# ─────────────────────────────────────────────────────────────────────────────
ax.text(11, 10.6, "PSCI — Architecture Applicative (corrigée)",
        color=NEON, fontsize=14, fontweight='bold', ha='center',
        fontfamily='monospace',
        bbox=dict(facecolor='none', edgecolor=NEON, alpha=0.3,
                  boxstyle='round,pad=0.3', linewidth=1))

plt.tight_layout(pad=0)
out = "architecture_psci_corrigee.png"
plt.savefig(out, dpi=180, bbox_inches='tight', facecolor=BG)
print(f"Image sauvegardée : {out}")
