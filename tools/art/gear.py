"""Výbava a nepřátelé: sprite psa (art/foe/dog.png, 300 x 240 s průhledností), zvětšeniny pistole, vesty, svítilny a psa (960 x 450)."""
import os
from outside import *
FOE = os.path.join(BASE, 'foe'); os.makedirs(FOE, exist_ok=True)

def dog(ox, oy, s, open_mouth=True):
    """Hubený zdivočelý pes z boku, hlava vlevo dole (vrčí). s = měřítko (1 = sprite)."""
    X = lambda x: ox + x*s; Y = lambda y: oy + y*s; TT = lambda pts: [(X(x), Y(y)) for x, y in pts]
    fur, furD = (0.55, 0.42, 0.31), (0.36, 0.27, 0.21)
    def leg(pts, w, c):
        line(TT(pts), w*s + 3.2*s, col=INK); line(TT(pts), w*s, col=c)
    leg([(70, -40), (84, -8), (70, 20), (78, 50)], 12, furD)          # zadní nohy
    leg([(-36, -36), (-30, 10), (-40, 50)], 10, furD)
    shape(TT([(96, -70), (126, -84), (150, -70), (132, -64), (110, -56)]), furD, 3*s)   # ocas dolů a ven
    body = smooth([(-70, -66), (-40, -84), (10, -80), (60, -86), (100, -80), (112, -56), (96, -30), (60, -26), (20, -36), (-20, -22), (-56, -22), (-80, -40)], 4)
    shape(TT(body), fur, 4*s, sh=dict(depth=.55, sp=4*s, side=(0, 1)))
    for k in range(5): line(TT([(-12 + k*14, -70), (-6 + k*14, -48)]), 1.6*s, .6)       # žebra
    for k in range(12): line(TT([(-50 + k*12, -80 - (k % 2)*4), (-46 + k*12, -94 - (k % 3)*3)]), 1.6*s, .85)   # zježená srst
    leg([(60, -34), (52, 6), (60, 50)], 12, fur)                       # přední a zadní bližší
    leg([(-56, -32), (-62, 10), (-52, 50)], 11, fur)
    for fx in (60, -52, 78, -40): fillp(TT(ell(fx - 4, 52, 10, 4, 8)), INK)
    head = smooth([(-66, -64), (-86, -82), (-112, -86), (-136, -70), (-162, -56), (-166, -42), (-140, -34), (-108, -32), (-80, -36)], 4)
    shape(TT(head), fur, 4*s, sh=dict(depth=.45, sp=4*s, side=(0, 1)))
    shape(TT([(-96, -82), (-100, -116), (-82, -88)]), furD, 3*s); shape(TT([(-82, -80), (-78, -108), (-68, -82)]), fur, 3*s)
    fillp(TT(ell(-118, -66, 6, 4, 10)), P['yellow']); fillp(TT(ell(-119, -66, 2.4, 2.4, 6)), INK)
    line(TT([(-130, -72), (-112, -76)]), 2.4*s)                       # zamračené obočí
    for k in range(3): line(TT([(-150 + k*8, -62), (-148 + k*8, -54)]), 1.4*s, .8)   # vrásky na čenichu
    if open_mouth:
        shape(TT([(-164, -44), (-120, -36), (-150, -26)]), P['red'], 2.6*s)
        for tx in (-158, -148, -138, -128): line(TT([(tx, -42), (tx + 1, -36)]), 1.8*s, col=P['white'])
    fillp(TT(ell(-164, -54, 6, 5, 8)), INK)

def sprite():
    new(300, 240, seed=301)
    fillp(ell(150, 222, 110, 14, 30), P['plum'], .35)
    dog(160, 170, 0.92)
    save(os.path.join(FOE, 'dog.png'), mode='rgba', grain=.06)

def cus():
    cstart(311, (0.84, 0.54, 0.44), P['rust'], .2); ground(390, ASHD)
    dog(520, 360, 2.1); cfin('dog')
    # pistole
    cstart(312, P['slate3'], P['slate'], .3); ground(400, (0.5, 0.46, 0.46))
    shape([(160, 140), (760, 140), (800, 170), (800, 230), (520, 230), (490, 290), (420, 290), (400, 230), (160, 230)], P['steel'], 6, sh=dict(depth=.5, sp=5, dots=200))
    shape([(400, 230), (540, 230), (500, 430), (360, 430)], P['brown2'], 6, sh=dict(depth=.5, sp=5, cross=.4))
    for k in range(8): line([(420 + k*12, 260 + k*20), (470 + k*12, 260 + k*20)], 1.6, .6)
    shape([(500, 250), (580, 250), (570, 330), (510, 330)], INK, 5, a=0); line([(530, 262), (548, 316)], 8)
    for x in range(560, 760, 26): line([(x, 150), (x, 220)], 2.4)
    line([(170, 170), (740, 170)], 2.4, .7); shape(rect(150, 160, 30, 50), INK, 3)
    text('LOAD  AIM  SHOOT', 480, 120, 26, anchor='c', col=P['cream'])
    cfin('pistol')
    # vesta
    cstart(313, P['olive'], P['oliveD'], .3)
    shape([(300, 40), (400, 40), (480, 110), (560, 40), (660, 40), (720, 150), (700, 440), (260, 440), (240, 150)], (0.40, 0.42, 0.30), 6, sh=dict(depth=.5, sp=5, dots=300))
    for y in (220, 300, 380): shape(rect(250, y, 460, 30), P['brown2'], 4.4, tn=.3); shape(rect(460, y - 6, 40, 42), P['steel'], 3.4)
    shape(rect(390, 120, 180, 90), (0.30, 0.32, 0.22), 4.4, hat=(45, 8, 1.4, .6))
    cfin('vest')
    # svítilna
    cstart(314, (0.20, 0.18, 0.26), P['plum'], .3)
    glow(720, 200, 280, P['yellow'], 12, .06)
    fillp([(700, 160), (960, 20), (960, 400), (700, 260)], P['yellow'], .4)
    shape([(160, 170), (560, 170), (660, 120), (720, 120), (720, 300), (660, 300), (560, 250), (160, 250)], P['red'], 6, sh=dict(depth=.5, sp=5))
    shape(ell(720, 210, 20, 90, 24), P['cream'], 4)
    shape(rect(300, 150, 60, 30), INK, 3.6); line([(200, 190), (520, 190)], 2.4, .6, col=P['white'])
    cfin('flashlight')

if __name__ == '__main__':
    sprite(); cus(); print('gear ok')
