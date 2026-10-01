from .level import Level, Platform, Point

FIRST_GAP = Level(
    name="First Gap",
    width=24,
    height=10,
    spawn=Point(x=2, y=2),
    goal=Point(x=21, y=2),
    platforms=(
        Platform(x=4, y=0.5, width=8, height=1),
        Platform(x=17, y=0.5, width=10, height=1),
    )
)