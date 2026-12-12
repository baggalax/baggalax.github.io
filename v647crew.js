/* v647crew.js - BAGGA LAX 1.6.2 (Chucks + Friday): EVERY CREW CARD IN THE REFEREE-STYLE FRONT BUILD.
 * Charlie (crew_examples_v3, approved): all crew get the front-facing version of the game's referee body (round dome
 *   head/cap, rounded torso, 2px hands, chunky boots, the same outline), dressed in their own colours, hair, hats and
 *   props. Jack Frost redrawn on the same base so he matches. Greg Beast (1.7) bulked up like his player card.
 * What it changes (art only - no ids, saves, prices, boosts, text, frames or rarity looks):
 *   CARD   - every crew card face (K604): the art is swapped, body-centred, same floor line + size for all crew.
 *            Plain crew cards are redrawn here; Jack / Santa / Rudolph / Clampus / Greg keep their own card add-ons
 *            (Christmas / collab frames) and get the new art through K604.draw.
 *   ICON   - the crew item icon (locker tiles, crew picker, reveals): the cached icon canvas is repainted in place.
 *   SIDELINE - the crew spot next to the bench in a game.
 * Art: one 26x24 sprite per crew, embedded below as PNGs (card art padded + 20x22 icon). Built by /root/t/crew/.
 * Kill switch: window.__rl_no647crew = true (read live: new card draws, icons and the sideline go back to the old art).
 */
(function () {
 'use strict';
 const Wn = window, D = document;
 if (Wn.__x647crew) return; Wn.__x647crew = 1;
 const off = () => !!Wn.__rl_no647crew;
 const LOG = Wn.X647 = { err: [], cards: 0, icons: 0, side: 0, ready: false };
 const fail = (w, e) => { if (LOG.err.length < 12) LOG.err.push(w + ': ' + String(e && e.message || e).slice(0, 160)); };
 const ART = {
  "crew_trainer_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABn0lEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa3icyj8MuUUMEDlCljESsgCb4RiW3WHCaxETpRbAfIktOIkOrta2IoKWVFf1McSp/GOY+ooMS95//02UT95//82w+Sk7A8nBxcDAwDCtvxzOVgxsRJFD5iOrI9kSZHB/fT0DAwMDAz8/Nwqf4nzCK6bw//GqAoKGyIZNwJu6GInNJ9gskw2bgFcvzGJGYiwQmt+B17B3iRUMtx/dZ7j+ASHmp6cIt4QFnwWEDIdZ8HhVAQPDiYkMDBr55Ef8z9v3SBLHm0/w5VrpUsxM+eX7L4aP86cw6H9lYFhgHE58Afn83hUGBgYGhj9n5jAwMLyARHDbLIYPcmpwNQLfbjF8+f6L4f5XHgbu2/cYvrbNYvBjqCAuCfOKKfx/fu8Kw7RFWxiy4nwYJJV0IJbIKeA04PGjBwSLfaxxkhXnQ9BQUuoVjOCCuZ6ugFdM4f+XL1/+f/ny5b+WicN/XjGF/1omDnAxfImFZAuQDcUmRpUCkqYNCXRXfn71gBGb2IA3iQDy6chmj4ByVQAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABhklEQVR42mNkwAN4xRT+o4t9fvWAEZ8eFnwGxan8w5BbxACRw2UwIzbDsBmEYfAdJqyGMpFjGMz12IIEq5db24oIGlhd1ccQp/KPYeorAga+//6bKBe+//6bYfNTdga8XmZgYGCY1l8OZysGNqLIIfOR1eE1EBncX1/PwMDAwMDPz43CxwewxvLjVQUENcqGTcAay4z40iE2g2XDJpDuQgYGBgah+R14Nb5LrGC4/eg+w/UPCDE/PUXUWOYVU/hPyCCYYY9XFTAwnJjIwKCRT1yk/Lx9jyRxeDrEltphQLoUM4F/+f6L4eP8KQz6XxkYFhiHY4Yhr5jC/+f3rjAwMDAw/DkzByXwZeUU4HyBb7cYvnz/xXD/Kw8Dd1Uaw9e2WdgjBWbgtEVbGLLifBgklXQgBiIZhg4eP3qAsyiDh2FWnA9BA4gpF1kYGBjgrqIZ4BVT+P/ly5f/X758+a9l4vCfV0zhv5aJA1wMX0TiNQzZAGxiJBcO5ABGYiqnz68eMGITw6YXANPiwI8jphySAAAAAElFTkSuQmCC'],
  "crew_trainer_1": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABiUlEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1xX5BeG3OU3bBiWITsGJs5EyAJdkV9YLYBZrCvyC8OXK19OIM4nMAuIBZffsDF8fvWAEZtPWAhp3jatjKAFXlldDLoivxguM2BaQDC4Xr79TJQvXr79DI8f9KAiaMnZlc1wtmJgI4ocMh9ZXbh4AWmWIIP76+sZGBgYGPj5uVH42AB60mbCp1A2DNPrHz9+xRCDqTt94xJl+eTxqgKchsPA6RuXGEw19DB8w0iMBQ/vXMHrEHkVHYaVLycwrHy5ioGBgYFhnd4xFEtY8FlAyHCYBY9XFTAwHHzAsFIDuxqiIv7C+fMkiaMDFkpL2Id3rjD8Y2BgKPyWRp4lTOfmMDAwMDD4h01g0NXEDIvL128wbFy9mME/NJYh6JIVeaUwvATW1MBdZl2/QTCv4PUJeoEHMxTdUkL1ChMDHQBxEf8ampNF9TDFGNgIaieq0sIw+PUllIoLW9VM9+BiJLUBgS0xENugoCkAAGQGpsxhgfMUAAAAAElFTkSuQmCC',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABfElEQVR42rWVoU/EMBTGvy7LDCFnBigCJIiRsDkMfwLmAgmHwiJQw2AJwaGmUDjURgLB4DGYCxzZLrmJS9jl1HZ34rKAmAAMHdvabiOBT7Wvr7++9rWvBCWanV/+LNriKCBlc0gZSFcTZswbKww4u7DEg+lqwoXRRXQ1YaK3Q4uNkMLqyhsriKOAZOEyz/H+4rgStnV4Dl1N4OEHFkcBYbYcTuJa0YWTOD1Pul3uGT7ZZ2l7Zfs0N5btZ/32FkwxMKvX2xMAQKMxk+vzRLMuFY2LLYtxnk7fGBv1a/tu/Xs4dEwhiKrtu9jQjDQgIoIN+t3SpCytrsMOLdihAwC4MR4RRwGRi7AqEIUNHRN4CGBr+TFhUl46nV/ZSy92lQb9Lj4AHL0fVAOl50sAQLNlQV/T2OfW83F3fYXm7j523M3qapNWGg4sCxXdRZlnLFYSr+czC4jqooQ/ljgpo+8XMGewNijCacICy0BGbq7I8r6Hf9kyqfM58RIlSsoXejihUFNAU8wAAAAASUVORK5CYII='],
  "crew_trainer_2": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABRElEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa7guixWG3GUxhv/EWMZIyAJshmNY9ucYXouYKLUA5ktswUl0cG1bZkbQEq+oUwy6LFYMxxgekOYTUsHlP8fIj/h8g3wGBgYGht2y2gyuj6/CxVH50eQlYVicoAcXPz83w8ePXzGCC1/kE5W68MULIQuIyoywVPN4VQGGnGzYBAaq5BMGBgYGW54AvA45/GUDeT7hFVP4j2y4goQWhpoHL64RZRELMcnz48+XDA9eYBfnZxcnqJ9q+YTsAnLZPAVoBG9g0P2PpYD8c5zh8dICqBoqRfyHH6/gcgIcYvC4IJTC8AYXNo3Yig9CSXjg4wSeVD9cgCRjAQMGhi+QoIKJEWMCwTiR/aOAIvaY5QEDNjGy44RuDQn0Gu/zqweM2MQGvEkEAJJ1jkuc83N0AAAAAElFTkSuQmCC',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABOElEQVR42mNkIAB4xRT+o4t9fvWAEZd6FkIG6bJYYchdFmP4j8tgRlyGYTMIw+A/xzAMZSLXMJjr0YMEp5e3LTMjaKBX1CkGXRYrhmMMD3C7kFRw+c8x4iIl3yCfgYGBgWG3rDaD6+OrcHFUfjQDwUiBhSG6l/n5uRk+fvyK4WX0iMEby/jCEZthOA1EToePVxVgyMmGTWAgOR0yMDAw2PIE4I2Qw182EHYhr5jCf2SDFCS0MAx68OIaTkNZ8Lng48+XDA9eYBfnZxfHqofidEhU4bBsngI08Dcw6P7HUjj8Oc7weGkBVA0ZkfLhxyu4nACHGDzssMU0Vi9jSw7oWQyXOvqEITx5fLgASToCBgwMXyDehYnh0okzDGX/KKCIPWZ5wIBNjKgwpAQwEls5fX71gBGbGLo+AF+JjksycC7QAAAAAElFTkSuQmCC'],
  "crew_speed_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABeUlEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1xX5BeG3OU3bERZxkjIAmyGY7MMn0VMlFoA8yW24IQBFkIGLGqKI2hJXN0iBl2RXwyXGRAWIfuMCZ/m7z//EOWT7z//MBzdbszAwMDA8Om0LvHBxcDAwLC6MwnONk2diSKHzIepw2YBQUuQwenZ6QwMDAwMgrycKHxkwGd6mTRLPr96wGiYtQJD/P3n7xhi2NSRlU/OT4vAazhyUPGZXkaJeEZiLNB5aYXXIVfEjzF8Oq3LwGd6GU4jW8KCzwJChsMsOD8tguHuaQYGBobL5Ef8l7PviBLHlbpYKC1hdV5aMcQyPGI49ugzPLhIsmTxWjloBB9j+KS6ATPJ3g5gUNimwfDA6wYDAw5fEB3x2CxAtohQ6sIbJ9hKVpihWC00vUxZjqcEEBfxR/QhtM1FTDFxwqmLiVCcfHp5H9NgGM3AwIAsP6DBxUhqA+LzqweM+GpBUhsZVAMA2lecWwnVFkwAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABbElEQVR42rWVMUvDQBTH/xeC4NCAUOwmXQSHBhHJUvwETo5d7CCI4IdwcPMLFMStLoIITvoFNEuQIucgiHh0SygKOSG0FHTQxGvuXRoCvuVy7979eO/9L3cMBVZbbn7lfTISrGgPKwK59Ym2xkcLhWBGwSgQBaagVhVYmj3VEpsK7h935wK7R3249Qk4/qAyEszKBybjaakMk/EU97ebAIA4cOmSAeDyZC/79vZPZ9bUeRqnwkigasHZAQBgqbY4M1fN8bgZKCPBNg4vtE0fMtF8VNzcczjodQpBarmOxyEjwZgJ1grbhaI8NXzEgQvH49koI8HsPGweKIUNeh28BgDAy4ny+fBeyp9X2UYFa4Vt7GIIfyizko3A86uV3+b7iFev9WPysoPmzRrE9jOQy854OQAgYSrUpLJV5r5LASTc4+X/lCpmFuVu/WfcetR9DbPKFtXDOHzTIekIQF3/95JZmcdJRoJRtzMl6DcnZ5xbFKHv5QAAAABJRU5ErkJggg=='],
  "crew_speed_1": ['iVBORw0KGgoAAAANSUhEUgAAABoAAAAgCAYAAAAMq2gFAAABNklEQVR42mNgGAWjYBRQChjRBXjFFP4j8z+/esBIrGH49LJg01Boyc/AwMDA0H/8I16DsDkEl14WUlzK8vsjTjlCPmchxhJsFsANgMph8y0yYCJkET5LSFFHVNDl2skRVDP50COoZfzk+SjCUIwoH0UYijH8YeUnP+hEeTlQXI3uC2zqiM5HsCSKC3CxMTN8+/UXr5r+4x9RUiJBH6HnBwYGBqyWYFNHVGKIuPkTYgCSIdh8imwBTM8KdXbSiyAGBgaGk0IcBBOD+bsfDPhKDUZiS4Xn964wPDIxwZCXO3OGQVJJh2C5SDAffX71gBFmmdyZM3jVUZxhYQCXj4gBTJRYgk+cYGLAF0e4ADFxxERMHOEymJQ4YmKgExg8FvGKKfzHFz+w+KO44qNZK4jY1g0lrSWaAgAeeYfYMbFb5QAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABB0lEQVR42mNkYGBg4BVT+M+ABD6/esDIQATApo8Fxim05GdgYGBg6D/+kaAmZD66PhZCtrP8xm4BLl+w4DIM3SC4Bqg4usthgAmfJnwAp4W4NOTayeE1cPKhR1BD+Qm7MMJQjKALIwzFGP6w8hPnZVFeDhSXYGMjq0EGjLAAhkU/uaD/+EeGz68eMDLhkiTGAIKREnHzJ0QxkgZ0lyMbBFO/Qp0d1cu4EvXze1cYHpmYoMjJnTnDIKmkgzOLYk02n189YIQZKnfmDAMuNSSlQxjA5kJ8gIkUw3CJYSQbfGGIDeALQyZSwocYNUwMVAb0MZBXTOE/rvCDhS1J5SElgJHYCojYSAEAyw52g2/oh1gAAAAASUVORK5CYII='],
  "crew_speed_2": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABYUlEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1xX5BeG3OU3bERZxkjIAmyGY7MMn0VMlFoA8yW24IQBFkIGbJtWRtASr6wuBl2RXwzHXpFhyfeff4jyyfeffxjufOZiIDm4GBgYGPbPrYKzFQMbUeSQ+cjqSIp4XjGF/49XFWCI8/NzM3z8+BVDXDZsAgOuJE4wdWGzCJcFhy7dh4vZ6SliWoIrs8HEsVkGMxxZHV6f8Iop/Ed3CQzIh+7A65OHqz3w5hO8qQvd8BOdMnC2RfkTFHUPV3v8x2URiiXIrkdJoq+uMHCK6RAtTlISphZA8Ql6nByBBpds2AQGQZNyBq0wVM3vz3TCE4TsaiLyCb6yB1/EP1ztQbAkJjm4YIaSUq/gDC5CiYHsOMEFYEkXOdnCxCRXk1Az4oqT5/euoPAllXSwihGVGbEpwpcYqNqQQLcIWzlFbIOCpgAARbierR7kBOgAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABKklEQVR42mNgGOyAkZACXjGF/8j8z68eMJJlIMwgXZFfKOKX37DhNZgRl2HoBqGDy2/YsBrKRI5hMJejBwcDAwMDCy4N26aV4TXQK6uLQVfkF8OxVwRciG6YYmAjVva2aWXw8MQbhrxiCv8fryogKonIhk0gPlIIGQoz7NCl+3AxOz1FBkZsAfv51QO4OLrBMIOQ1aC4kFdM4T+6LTAgH7oDpwsfrvYgLtnADEI27ESnDMOJThkMNTiTDbKrkMH3V1cYOMV0CIoRdCElgAVbTB2Belc2bAKDoEk5g1YYQsP7M53wiJJdjSUvYwsHQpHycLUHzgICw4XYYhsbwFXasODTBItZi/InKHzJ1XjKQ1xefn7vCl4XSirpYPcyNkF84Up2FUDIUFxhCAC0bIE6BJsV5QAAAABJRU5ErkJggg=='],
  "crew_strength_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABYUlEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa7ivyi8Muc0MEDlCljESsgCb4RiW3WHDaxETpRbAfIktOIkOrmltZQQtyarqYvBV+cWw7BUZlnz6/ocon3z6/ofh4FMuBpKDi4GBgWFJfxWcrRjYiCKHzEdWR7IlyOD++noGBgYGBn5+bhQ+xfmEV0zh/+NVBQQNkQ2bgDd1MRKbT7BZJhs2gYEq+YSBgYHh+b0reB0iqaRDnk94xRT+EzKcWIuIivjz58+TJE5yZmRgYGCYlB3KIMbDxhDatohhdVUcXPzVl18MYjxsDJ27rpFvyZ8zcxgYGBgYdrzgYJCVU2DYX9LAwMCgBJd//OIBw+NVBXB1FEW8rJwCTjWPHz0gmMLwxgk2jTBDSalXiM7xlACiIv7Hu0cMDAwMDBxCchhiVClWRHlQPfv6yz8GbGJkxwldggviOtQaD7fYAAMASVKP2EzVEvcAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABU0lEQVR42mNkIAB4xRT+o4t9fvWAEZd6FkIG+ar8wpDbzACRw2YwIy7DsBmEYfAdNgxDmcg1DOZ69CDB6eVpbWUEDcyq6mLwVfnFsOwVAQM/ff9DlAs/ff/DcPApFwNeLzMwMDAs6a+CsxUDG1HkkPnI6vAaiAzur69nYGBgYODn50bh4wI4Y/nxqgKCXpYNm4ARy4yE0iE2g2XDJjCQnA4ZGBgYnt+7gteFkko6hF3IK6bwn5BB+AzFGynnz58nSRxvwmZgYGCYlB3KIMbDxhDatohhdVUcXPzVl18MYjxsDJ27rhFn4J8zcxgYGBgYdrzgYJCVU2DYX9LAwMCgBJd//OIBw+NVBXB1REeKrJwCTtc/fvQAa0xjDUNsyQFmACF1TAxUBngj5ce7RwwMDAwMHEJyGGIkZz1RHlTHv/7yjwGbGFFhSHUvQ2xFLYlxi6ECAH3xj9gf4oCgAAAAAElFTkSuQmCC'],
  "crew_strength_1": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABdklEQVR42u2VMUvDQBTHfynlKNioIO0gCAHRsZOKm5NgBjdnB6dODuIifgCXfADnrh2FOvgFJLjUsToUCg6pBUk6FCmNQ2hpkzR3SUWX/qfce5f3v/fe/93BEkssIYOmulEvG37Y5jltpf/zqsHdzfWIb5XAJyPTZARxwSNkH1+JRLlFCcZZxpVTqVzbrkutuiclOb9/oVTM4TkpMwFoCKGUSUMIuv0RqcsF8HlRmXyf3j3N+KbX0/tSk0zj4eYYgLUVMbNeeE70suE/Xh9Ig5iWnaguTXVO4shMy+ZX5gTg7fU58SA7lcNsmehlw5cFDxPNu3aUGt9sNpXtu1sbnBztZ1PXIkic+PfaJQBnlo2e/46WYygmgri9qgJQr9fVSTynrZkWPhBLMLablo1M5omZeE5bC1983lBESAMp25OeZJ542WGSJJxXCVIoFAAYDAYRmxe6GFudHq1OL90wloqzyXb7I+JsmR6tP5NwcLpQ4+fa/hk/FqOQqqjThPEAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABY0lEQVR42rWUMUvDUBDHfynlUbBRQdpBEEpEx04qbk6CGdycHZw6OYiL+AFc8gGcu3YUquDkJtGljtWhUHBILUhfhyKldSgtSd7LSy14U95d7pd7d/+chcHsYmkc98mgZZlysiZQb31ViS0ziSWBLR1MB1LAn99aaGYR2LR6XUuUK2/2elQrO6nA09tXCvkMMjBUCFAXYq4K60LQ6Y8wXhng66w8ez6+eYzEwufwe0Zg2O6uDgFYWRKRs8m0U76/3EtNdD1fO2XLpEMd2PV8/qxDgPe3Z2OFW+X99ArtYmmcBopD5x5Ko9GY27+9scbRwW76lBcx5U/5qJ4DcOL52NkfJUEOxWxY1xcVAGq1mh4og5bleowBLWzqdz2fJGklyiYMlENB/BzvoeM4PDy9LN5DGbQsnWyySQm5XA6AwWCg+GRsKTTbXZrtbrKwC/lo4Z3+CJ0vdcH+i2wmX41u4mSfar+Iro5sQkqIWgAAAABJRU5ErkJggg=='],
  "crew_strength_2": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABQUlEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa7ispBSG3GMGhv/EWMZIyAJshmNY9vwZXouYKLUA5ktswUlUcH36+I7oyOXn4mD4TG6c5JU1ELRgUlcDw8dvPxhIDi50C9qrM1HkkPmEHMJEbHBUtk5nYGBgYBATFUbhU5xPeMUU/tc2dBA0pLmhAm/qYiQlEyJb2NxQQXSmZCRkOLE+wWcZIyXBRGywERXxD+49IMgmK3UhG7B40Qw4W0FJAas4PguZGOgAsOb4z68eMC5eNAMlXhYs2YTXoMWLZpAW8RgFpUkUg4CAAAMDAwPD5T3TGHRdsuDyl/dMI5iEiQoumAXI4MOHD0QHF0FL0F0N42OzmKyinldM4X+AjRySJQwMyHyYGK+Ywn+yKi26NiTQa7zPrx4wYhMb8CYRAIQchPBxjOSqAAAAAElFTkSuQmCC',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABL0lEQVR42mNkwAN4xRT+o4t9fvWAEZ8eFnwGyUpKYcg9ZmD4j89gRmyGYTMIw+Dnz7AaykSOYTDXYwsSDC9/+viOgVjAz8XB8JmYMMwrayBo2KSuBoaP334w4PUyumHt1Zkocsh8XJYy4XNFZet0BgYGBgYxUWEUPj6ANZZrGzoIamxuqMAay4yEEjSy4c0NFQQTOCM2g4h1ITaDGUn1KiGv44yUB/ceEGQTjGVkxYsXzYCzFZQUsIpjM5yJgcqABTnWFi+agRKOC5Zswqt58aIZuCMFo5AwiWIQEBBgYGBgYLi8ZxqDrksWXP7ynmk4kw1OL8MMQwYfPnwg6GWsBqK7BsbHZgnB4otXTOF/gI0ckoEMDMh8mBivmMJ/ggUsNQAjMZXT51cPGLGJYdMLAJbxhPBYOvriAAAAAElFTkSuQmCC'],
  "crew_oc_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABcklEQVR42mNgGAWjYBQQAozEKuTl5f2PLvb582dGqlgCM/z58+cYcpKSkkRZxkjIAmyGY7MMn0VMlFoA8yW24CToE15e3v+79x8lOZJdHa0xfIXXEl9dXoZpbWUEDc6q6mLYfPkzziBjwqcZ2QLFwEYUOWQ+IYcwERsM99fXMzAwMDDwy6ih8ClOwry8vP8fb24maIisby3e1EV0PsFmmaxvLXXyCQMDA4N83Gm8Dnm4yBSrOMxyvPlEPu40URbAfDk5WZehd9o8hsnJuihqWIiJuO+vrjBwiulgFUcGIS27IIxAT4bcuZKkpy5cQD7uNIPNag9Ecl60hbQcDwsGWd9ahvqCYAw1jRPWMjze3AxPAMjFEHJ5RlTE71lei1ONS2QzShk2bdEWhqw4HxRL8AYXtqSJbCi6ujU1bgxityYxrKlxIz3iiQW5cy9jFaeaJWTneF5e3v+ioqIoYq9fv2bAJkZWpUVNwEJEEPwnUmxgAQDN6aO/8v/lawAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABZ0lEQVR42mNkwAN4eXn/o4t9/vyZEZ8eRnwGPX/+HENOUlISr8GM2AzDZhA2g7EZykSOYTDXYwsSRnQDd+8/ykAqcHW0hrsWw0BfXV6GaW1lBA3Jqupi2Hz5M4a3mdAVIhumGNiIIofMx2UpEz5X3F9fz8DAwMDAL6OGwicp2fDy8v5/vLmZoEZZ31qssYw3HWIzWNa3lvR0yMDAwCAfdxqvCx8uMiUchry8vP/l404TZRjM9ZOTdRl6p81jmJysy8DAwMDAgkvT91dXGDjFdLCKI4OQll0QRqAnQ+5cSfyxjAvIx51msFntgUhCi7bgzikwr8j61jLUFwRjGNY4YS3D483N8MhBzqqSkpK4I2XP8lqcLnSJbEbJ09MWbWHIivNhkJTE4mVsyQHZAHR1a2rcGMRuTWJYU+OGP1KIBblzL6PwKTKQqJzCy8v7X1RUFEXs9evXDNjECBaw1AAsOLzxn0gxDAAAL5ybMZ2u3wMAAAAASUVORK5CYII='],
  "crew_oc_1": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABsklEQVR42u1Wz0sCQRT+1tRDZBGEUCKZIBgZ5WUpj9Evj0F66C8QuggeO4g36SSdO3uwP0Cou8QSTIKRuCaCa+HSJT14SNwuuey6q/tDqYsPFvZ9M/O+ee/NmzfATGYyEy2h9E50OD3CMNbh67rWW/Uav0uGFGORFAQ9ZJQWgZpxJVlhLJFlUoKBl2rh1B2uvS1ak+TxhcFdMoTTy7oxTwCAa7V1ecK12oikCjAcLgA4PzgU/zfOUrIxqS6dZypcA7nYX8bV9Y1Mn0qdOJweoZGLaxpxRzNjTxelt07UyNzRjOqaYUKrHoImy8DBhhXjTZYBALh8ND5qJQDAqjdgrE6aLCMa6vjy8t3+6i4fjUYujt7T7WSJJ6SIYHBHQURIEVO5uwCAa7xhccGKh/s8jo7DMnzgqWVu3lyd9EkWfZJFLJFGpcph3buNSpUTv1giDUKKcPloc550+DrljmYEaYI/+XesONckiT8RCUrlmjlP1M7+qF0H/F4E/F7zOfFv7gIAyq/PCgywjzy6hki63e5ozGafvGlZv79kWM+2BDXMVNP604fEcMfr8HVKDfv3J9EPYTmspt4LQzUAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABn0lEQVR42q2Vz0vCYBjHv7PpIbIIIiiRajAwMsrLKI/RL49BeugvELoIHjuIN+kknTt70D9AqLuEBG+CkTgTwVk4uuQOHhLtksO1d3tn9MBgz/Pu+ez7vM+zdxxszLu8Pvod09QWZ5fD24EKqbBpLZrGyA7M0WA0kBlcokJdf4GN1dO2hFry3pbEBD48l1FIhXF62bJWCABKt+dIodLtIZouwbZkADg/ONTvN87ShrVJf/I5Zslju9hfxNX1jcFnGbXL7XyCmeiPZald5uzmkAb2x7LUF4zhvBWsI5fhlSOmxI5cBgD4RAnvzSoAYEUIWs9hRy7rSZpYNKr48X2ihHY+gcHjrfOmEFJBKLRjghJSwdTfMgAo7VfMz/G4vyvi6DhiiI8rcM3MsudwSHIYkhziyQzqDQVrwjbqDUW/4skMCKnAJ0pshZra4vyx7Ghy8z/UNywtr0405USHVWtNtkLabFmpCQYEBAOCsz0MbO4CAGovT6YY4DGNCxPY7/etY27PdAcs//VpiA3cC6DFmAfsfxjn5OekqS2OFqPlfgPWTaymELF68wAAAABJRU5ErkJggg=='],
  "crew_oc_2": ['iVBORw0KGgoAAAANSUhEUgAAABoAAAAfCAYAAAD5h919AAABb0lEQVR42u2Wv0rEQBDGJzGNhEEjQQheOrnON4itYJHOV0jAF7AyVaysrrPIK9ilOLA6ME8Qu8MuJwGLI7KEq2StVnKXvd010cMiX7ffDvvb2Z39AzBo0KC+0lQDEZFueoQQ7ddADJAkSasvCAJloCaD8AA8oAym94WwbHlL25Qh6szzHG4ujqWg+6d3aYwhCzi9ultrvz7etrwwDLuXIyLSajahtm3TajahlmUJ27Kl00SgIo1b/sFoDB+Lect3/UhYENKq48F4EJEIIZryOeIBGYAQoiEiLcuyFeM4jhzEIJHvCicTpwUAAJRlCabnQZ1lcPlgwvS6/gYZIogMwCDNbOssA9PzYJplage2qcVypew3M1KuOpbRYrmC0dE+F8T8OC2g0x41K871IxifHLZi5m+V0plULobzs+179fxSKN3gumwm2wb+6bukw46k/4unHBGpi59rXkH2gOf12qOdfk42r392r3X9pPy5vgDSdr26bsdUAgAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABXUlEQVR42q2VMUvDQBTH/6ldpDw0EoTDZpNufoO4Cg7Z/AoJ+AWc7FQnp24O/QpuHQpOBfMJ4lbcEgk4lMhROsl1kIPEe70k0DfdvXf8+N/7X14cMEFE6n9OSumgRTgcaDabGQejKGoFdqowDsSBbdBeF5hWz7VER18v0jTFw815I/D57dta71c3l3dPteLn66ORi+O4+RpEpMrlVHmep8rlVLmua93bruxoYDafGMWT4Qg/+crI++F4rzE1lzkoB+v8DjmwBkkpHSJSRVEYZ4QQdYUAMA59q4LJPAMAFEWBQRBgkyS4fRlgcb+BEOLPZSJSTSANq6rfJAkGQYBFktQfdjXy9ZaFcfmqQsNlrTBfbzE8O2aBOj+ZZ7D2sOqwH44xujg1Dq++SnSaNtqU66v9vXz/yBonTs827zSgy1zs4cBxcGCthz791oqZPAKXa9XDgyvkfk76u+1iyg7SBa94vrbNjAAAAABJRU5ErkJggg=='],
  "crew_dc_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABcElEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1xX5BeG3OU3bERZxkjIAmyGY7MMn0VMlFoA8yW24IQBFkIGLGqKI2hJXN0iBl2RXwzHXpFhyfeff4jyyfeffxjufOZiIDm4GBgYGFZ3JsHZpqkzUeSQ+cjqSLYEGZyenc7AwMDAIMjLicKnOAnziin8Pz8tgqAhhlkr8KYuovMJNssMs1ZQJ58wMDAw+IZIMTAwMDCUpU1j6JqVhaFu85pneC1iwWcBzHAGBgaGCxceYKiBifmGKDBsXsPwH5dFLMRE3PEjtxgsbdQYPnz4gGKBnJQIg5AYD0H9RKUudTWIj2atqoKLGRgoEJ268PqkyckOHsG6JpgZ8/KZbwznp3lB42UFZRGva4I7N18+841gCsMbXNg0wgwlpV4hOsdTAohKXS9u/GBgYGBgkNDgwBCjSrEiyoPq2ddf/jFgEyM7TugSXBDXodZ4uMUGGAAAFKaRmdHg6nQAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABYklEQVR42mNkIAB4xRT+o4t9fvWAEZd6RkIG6Yr8wpC7/IYNp8GMuAzDZhA2g9ENZSLXMJjr0YOEBZfiRU1xBA2Mq1vEoCvyi+HYKwIGfv/5hygXfv/5h+HOZy4GvF5mYGBgWN2ZBGebps5EkUPmI6vDayAyOD07nYGBgYFBkJcThU9SsuEVU/h/floEQS8bZq3AiGWC6RCbwYZZK0hPhwwMDAy+IVIMDAwMDGVp0xi6ZmVhqNu85hmGoSzYDIMZxMDAwHDhwgMMg2BiviEKDJvXMPxHNpQFXxgdP3KLwdJGjeHDhw8ohslJiTAIifFg1YM3ltXVIC6dtaoKLmZgoIA3orC6sMnJDh74uiaYifzymW8M56d5QcNxBfGRomvChbtgOPMNa0xj9TK25AAzgJA6JgYqA7yx/OLGDwYGBgYGCQ0ODDGSs54oD6rjX3/5x4BNjKgwpLqXIbailsS4xVABAK8skZnDBAprAAAAAElFTkSuQmCC'],
  "crew_dc_1": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABbklEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa7goDxMWWYgcIcsYCVmA3XBU8PrLP7wWMVFqAcyX2IKT6OA6Ny+PoCVGSZMYRHmYGD6/IsOSX79+EeWTX79+MXz8hdsovOFxZUkJnK0Y2Igih8xHVkeyJcjg/vp6BgYGBgZ+fm4UPsX5hFdM4f/jVQUEDZENm4A3dTESm0+wWSYbNoGBKvmEgYGB4VMK/gTAN4eNPJ/wiin8J2Q4sRYRFfFnn/8iShxXhiQ6dRECm1ctIK+A/OhWxsDAwMDgGDaBYan9Jwz56IN88ARhwHCBdEs+v3rAKBs2ASniOTDUfFL9xcAHTWG1JVnkZUZsEck3hw2rWjMzM3i8oMcN1eLk1KlTDLUlWVh9xEKMAcorIEF1N+IHhhgDwz8GBgYGhlKnlXC55h4Sggu9ToEZjLAAtcas7jvLQNMkzMDAwNBaZExZ2YWcGPDVgqQ2MqgGAJL9hASewkkuAAAAAElFTkSuQmCC',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABXklEQVR42mNkwAN4xRT+o4t9fvWAEZ8eFnwGifIwYZGFyOEymBGbYdgNQgWvv/zDaigTOYbBXI8tSLB6+dy8PIIGGiVNYhDlYWL4/IqAgb9+/SLKhb9+/WL4+AvTPRj+u7KkBM5WDGxEkUPmI6vDayAyuL++noGBgYGBn58bhY8PYI3lx6sKCGqUDZuANZYZ8aVDbAbLhk1gIDkdMjAwMHxKwR85fHPYCLuQV0zhPyGDCBmKM1LOPv9FlDh64mZioABsXrWAcOHw0a2MgYGBgcExbALDUvtPGBqiD/LBI8uA4QJ+Az+/esAoGzYBKVI4MDR8Uv3FwAeN6dqSLMIJG1vM8c1hw+plMzMzeDjCwpKiMDx16hRDbUkWiktZcClWXgHx7t2IHxhiDAz/GBgYGBhKnVbC5Zp7cHgZvUyEGYIwDLUkr+47y0C1ZMPAwMDQWmRMfF5GjihspTO2CAUATPKEBHjEXAIAAAAASUVORK5CYII='],
  "crew_dc_2": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABWklEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1zW5BeG3OMzbERZxkjIAl0XLpzyHz58gFuGzyJGfBYgu/5qkyQDAwMDg3bdc6zq8VnEgs8n3z8iLDl7/SuGGDIQUf3F8PkVGT6ZHqvBoCDORzBiH7z8xJC5+AZOnzDh04xsgW/7bhQ5ZD4hhzARm4Q3V7oyMDAwMPBzs6HwKU7CvGIK/7eXmBE0xLPnFHmpCz2fYLPMs+cUdfIJAwMDA768wsDAwHB5zzfy8wmy4UeLOBkYUv4yWGv9ItkioiL+y7vvDHb7z2BY8OXdd6IinujU9fe8NtmlMN4c32WgA49gaY3PGPJPbzAzbC+BqtlzinYRf3nPN4IpDG9wYdMIM5SUeoWJgQ6AhRhF17dDindNT0kMMQZWfsqLFZbfH1HE/rDyM2ATIztO6NaQQG9AfH71gBGb2IA3iQC9YJQ6Crj5zwAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABUElEQVR42mNkIAB4xRT+o4t9fvWAEZd6RkIGyZr8wpB7fIYNp8GMuAzTdeHC6eoPHz7ADUY3lBGbYciuutokycDAwMCgXfccq+HohrJgU/T9I8LAs9e/YoghAxHVXwyfXxFw4fRYDQYFcT5C8cXw4OUnhszFN1BcyIRNIbJhvu27UeSQ+dgsZSLkis2VrgwMDAwM/NxsKHySkg2vmML/7SVmBL3s2XOKcCyjp0NsBnv2nCI9HTIwMDDgS4sMDAwMl/d8Iy4dIht0tIiTgSHlL4O11i+iDMUbKV/efWew238Gw7Av777j1EMwlv+e12YgBWDNKV0GOvDAl9b4jCH/9AYzw/YSqJo9p6gTKZf3fMMa01i9jC05wAwgpI6JgcqABZ/k9e2QIkvTUxJDjIGVn7Ssx/L7I4rYH1Z+BmxiRIUhJYCR2Mrp86sHjNjE0PUBAD2NlDocsO/sAAAAAElFTkSuQmCC'],
  "crew_fo_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABfUlEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1xX5BeG3OU3bERZxkjIAmyGY7MMn0VMlFoA8yW24IQBFkIGbJtWRtASr6wuBl2RXwzHXpFhyfeff4jyyfeffxjufOZiIDm4GBgYGPbPrYKzFQMbUeSQ+cjqSLYEGdxfX8/AwMDAwM/PjcKnOAnziin8f7yqgKAhsmETsIrDUhzR+QSbZciG9/Z2o8gVF5fCLWEhKiO6ZDF4zcJMzrouWZB8smca3GDS84lLFtygo0UrsWfEPdMYHq8qYAiTfUpZxH9594TBui8cqzg2EBcbRV7qwpnboUG56rE0A1k5flsaGzSCNzFIazhgyD+9cYBB0ciP4f65TQwMnt2kW/L51QNG2bAJ/5EjGB0IyWjBIx1XUBEMLmwlK7qhyKC3t5tB38CQQd/AkLQCkliAK/kSbcmLEzMYGBgYGCQsMjDEqFJpifKghujrL/8YsImRVWlRE7AQjnjUGg+32AADAGz8ljVydNteAAAAAElFTkSuQmCC',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABbElEQVR42mNkwAN4xRT+o4t9fvWAEZ8eRnwG6Yr8wpC7/IYNr8GM2AzDZhA2g7EZykSOYTDXYwsSFmyKt00rI2igV1YXg67IL4ZjrwgY+P3nH6Jc+P3nH4Y7n7kY8HqZgYGBYf/cKjhbMbARRQ6Zj6wOr4HI4P76egYGBgYGfn5uFD5JyYZXTOH/41UFBDXKhk0gPR1iMxjZoN7ebhS54uJS7C5kYGBg0HXJwp8O90xj6O3tZiguLiWQDl2y4IYdLVqJ07DHqwoYwmSfEh8pX949YbDuC8cqjg3ExUYRjmWcucQli8Fr1i+GVY+lGQjmlG1pbNDA38QgreGAoeHpjQMMikZ+DPfPbWJg8OzGb+DnVw8YZcMm4I0UIRkthst7pmH1LlYvYytB0A1ABr293Qz6BoYM+gaGuAsHYgF6ksFr4IsTMxgYGBgYJCwyMMRILmBFeVBD4vWXfwzYxAgWsNQALNgjBbUkxi2GCQDVYI+iC2EFSQAAAABJRU5ErkJggg=='],
  "crew_fo_1": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABNklEQVR42u1WQYrCQBCsNKuGVQnswZvgPidHL75jfyD6At+xF2ER/IOfUNybB0EMIbKZiRcNbmaY7kRBD+nbTHe6arq7JgPUVlttnHnSwG5vkBX3jruN9xCQa/K3v4PhSxuBCMzjAGzJbWAuILoX4HpKWzlzP5dgPR+zIJ/DCVyEyPWxUkp0EqVU3p/SINuf6T+2Rfa2uNIgtrIFQVtcRvF0/X5/sUn6o5lzusQ6sYH1R7PH6AQAWjpyEjlRp9pJur1BxiWXAokan6ZpqX0RiEu9ZS9Rp+KXvgbwDgAIE4JO9kZM5n9g4evLSiNMqNq1kje+2TQdOsqJVBLjKo4RJoRVHBsNlsSx01Ws7e2UnahjrLkfmbVct4GSIeDESNy0cFpp6YglQsALPCSKLI+7jWfbe/qT6AzUTY/baIsvTQAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABJElEQVR42q2UQWrDMBBFvwY3MU2CoYvsAulxvOwm58gNQnuCnKObQin0DrlEQ7vLIhBijEMsuZvW1NK3pJRop9HM03j+lxU8azKdN3bsuNsqX43ygZLzwTmrbzIvWDEYAzEwg8p/YL/ds5EkLPnjZRUE3j880pGIHdBaR3WotW7n6QV+vj51urC7YnleIPv0LBtFj4Kq/PW8DBbOFmuqsteHDDxbrC/3IQAMTeHt8CTjcIeT6bwJgULQXlHqur4o7gCZ62OWXdd5Ke+pAXALAMgrgan2DqBJ7/CWmp+dQV5J+Om1ogwG7oEp2kuDxt6UJfJKsClLZ/gxeR2V7Vn8VfskY2ff99NNWDBGoD5jC1Mt5MWhKXovFVx5qRhvHXdbxWKs9htRbY/bEvmsmQAAAABJRU5ErkJggg=='],
  "crew_fo_2": ['iVBORw0KGgoAAAANSUhEUgAAABoAAAAhCAYAAADH97ugAAABWElEQVR42mNgGAWjYBTQBfCKKfyH4QsfFvxH5hNrBhOxCg/famBgYGBgiJ81C4VPdYtgFuDiU2wRcvAolUih0Ojy+AAjIUuQDcUF7vU8Y/j86gEjWT4i1hKYDwn5jIWQIQJqAgQt+nDrA4NSiRTDxbIHlCcGYoKP7MSA7JtLicdR5JD5xPiaaB/pzbdkeHH0OQMDAwPDi6PPGfTmW1IneX9+9YDxXNo1uMFbXVYxMDAwoNAwi8+lXSOY6hiJzUdGs7Qw5GAOIWQJUfkIlyXoFpLtI14xhf/IFmx1WcVwQUuLweDaNbiY954woi0jKjF8vvORgYGBAcUSZHFiAAuxCpFdTw4gyqLbXU8ZlEr+Y82kRrP4GahSqKKX1oRKBFzxhDeOsGnCVtQolUjBHYOrcGWiZjmHzzKqF6q4gpmJ0ooPWf5ezzOcpTgLtXxEtbIO2UBsYoOmbQgAj5OdCDxafggAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABJUlEQVR42mNgwAN4xRT+84op/L/wYcF/GJtXTOE/Pj1MDESA+FmzGBgYGBgO32ogqJYoA9ENJstAmNeUSqQYkGlkOWyAEZdhyAZgA/d6njF8fvWAkaALiTEM3cXIgAWXBgE1AbwGfrj1gfgwxGXYpcTjBNUQjOUXR5/Dab35lqTH8udXDxjPpV1DMWyryyo4DRODqSEqlpGThtEsLRRxmEHYYhhvssFmGLrB2AxlxGYYskGteVcYDK4hvOe9JwzOPhiwjZGkSPl85yOKYTAxfICFUKwhu4gYgNeFt7ueMny49QEF3+56itdARmIKBmz5GDmZEXQhuiJkA9DzM3qhS1J5SEwhwURO8QWTu9fzDMP1LJS4jqiEja1U/vzqASN6KY0r6wEAYCSIuH1mZfEAAAAASUVORK5CYII='],
  "crew_gk_0": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABZ0lEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa7ivyi8Muc0MEDlCljESsgCb4RiW3WHDaxETpRbAfIktOIkOrmltZQQtyarqYvBV+cWw7BUZlnz6/ocon3z6/ofh4FMuBpKDi4GBgaFl/i6GBwIODKlTj6LQ6OyW+bvwOoKJHvkEpyWfXz1gtHULIMoQW7cAvKmLkdh88nhVAYacbNgEBqrkEwYGBoZaFy68Dmne8408n/CKKfwnZDixFhEV8U/efSdJHG8+wZdrSS1EkX3FiCuI0tLSUCI4WOMvhqFrbzCjJIhZs2ZhDTqcOb6uYyLD/HMQh+GKGy0ZRApLNGJkkBHiJK5Y2XDhAxKPDWsEY7P0zKOfDGce/cSqD8OSAAMBeKRefkN8FJnIscN9cnnPN9JKYWTfwRyA6mM28osVGNAV+YVhMHKQIssTXZ80o3mVWABJJN8oK7uQ0z82sQFvEgEALTihjMCxBpcAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABXElEQVR42mNkwAN4xRT+o4t9fvWAEZ8eFnwG+ar8wpDbzACRw2UwIzbDsBmEYfAdNqyGMpFjGMz12IIEq5entZURNDCrqovBV+UXw7JXBAz89P0PUS789P0Pw8GnXAx4vczAwMDQMn8XwwMBB4bUqUdRaHR2y/xdWC1iYqAyYEJPY7ZuAURptHULwBrLjPjS4eNVBRhysmETGEhOhwwMDAy1Llx4Xdi85xthF/KKKfwnZBAhQ3FGypN330kSh6dDbKmdFICs//OrB4yMyN5MS0tDCfxgjb8YBqy9wYwSWbNmzULxPkpOqeuYyDD/HMRCXGGpJYOI6UQjRgYZIU7MrLfhwgckITasgY/NgjOPfjKcefQTRR8LAwMDQ4CBADzAL78hPkhN5NjhLry85xvu0gbZ1TDLUH3CRlzWgwFdkV8YhiAHC7I81vKwGepcUgEkAr8Rn5eR0xc2MWx6Ac7AoYxCw72KAAAAAElFTkSuQmCC'],
  "crew_gk_1": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABfElEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QNGqlgCM1xX5BeG3OU3bERZxkjIAmyGY7MMn0VMlFoA8yW24IQBFkIGbJtWRtASr6wuBl2RXwzHXpFhyfeff4jyyfeffxjufOZiIDm4GBgYGPbPrYKzFQMbUeSQ+cjqSLYEGdxfX8/AwMDAwM/PjcInKwmjR+DjVQUEDZENm4A3/2C1ZDvHPzjf8wcTTstghqOrR7eEhRjvyofuYLBZjU3cA8LY7IZXP05LPH8wMciH7mCQh2W4slLM/NHVzcDAwMCQ4buL4eFqDxQfkeyT76+uMDAwMDActb0IF7M+rM/w/dUVBk4xHYL6WRhIANaH9ckqhfFaciR0BzyC5TPLMeTfnymBJwjZ1WRaAks98lDL0AGfoiODbJgHQZ/gzYzYStaHqz0YSK1XmBjoAIiK+BnQfJDhuwtDzJMId+LM8bCcjp72PX8wYRWDqcWW4wc+uD6/esDoiVZg4hLDVzPSBQAAV3aPoyjgi8UAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABbUlEQVR42mNkIAB4xRT+o4t9fvWAEZd6RkIG6Yr8wpC7/IYNp8GMuAzDZhA2g9ENZSLXMJjr0YOEBZfibdPKCBroldXFoCvyi+HYKwIGfv/5hygXfv/5h+HOZy4GvF5mYGBg2D+3Cs5WDGxEkUPmI6vDayAyuL++noGBgYGBn58bhU8w2aAH7uNVBQS9LBs2ASN9ohi4neMfXNLzBxNOg2EGoav//OoBIws+F8iH7mCwWY1N3APC2OyGIYdhoOcPJgb50B0M8rDEW1aKmf66uhkYGBgYMnx3MTxc7YHiUrwu/P7qCgMDAwPDUduLcDHrw/oM319dYeAU08Gqh4WY9GZ9WJ+BWIDVwCOhO+CBL59ZjiH//kwJPLJkVxNhICwW5aEGowM+RUcG2TAPrHJYEza2Yunhag+i1DExUBngjZQZ0HSW4bsLQ8wTh1swcgoshyCnLVj6xCYGUwvLKfTx8udXDxg90QoLXGLohQoAozmPo+3zCf4AAAAASUVORK5CYII='],
  "crew_gk_2": ['iVBORw0KGgoAAAANSUhEUgAAABkAAAAfCAYAAAASsGZ+AAABZElEQVR42mNgGAWjYBQQAozEKuQVU/iPLvb51QOi9LMQa/inbcIYcnxeDP+JsYyRkAXYDMe07C1ei5gotQDmS2zBSVRwnb3+lejI3d/LwWASS4YlNy4oMCiI8xG04MHLTwyZi28wkBxcDAwMKBb4tu9GkUPmE3IIE7HBsbnSlYGBgYGBn5sNhU9xPuEVU/i/vcSMoCGePafwpi5GYvMJNss8e04xUCWfMDAwMKywwh3mXjWsBPMJIz4LckU+EB3uk98I4LQIbxK2VpNjYGBgYLj94RuDqgAXhvyai/cYJDlZGKzV5Bgmv/lEftmFD+jLS2C1nCRL+K00GBgYGBhqe04x+Kr8wUzWd/4wbC+BqGE4doqyiPdVwe3azXe+EUxheDMjNo0wQ0mpV5gY6ACIivgHHyBJWUFAAEOMgYGNoH4mQnGiK/ILw2CEBQwMuiK/8NYldAsuRlIbEJ9fPWDEJjbgTSIAdR2ACIRPI24AAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABVklEQVR42mNkIAB4xRT+o4t9fvWAEZd6FkIGfdomjCHH58XwH5fBjLgMw2YQpsFvMQxlItcwmOvRgwSrl89e/8pALNjfy8FgEkvAwBsXFBgUxPkIGvbg5SeGzMU3GPB6mYGBAcUw3/bdKHLIfGyWMhFyxeZKVwYGBgYGfm42FD4ugDOWt5eYEfSyZ88pjFhmJJQOsRns2XOKgeR0yMDAwLDCCnfEeNWwYk2HjNgMyxX5QHSymfxGAMVQrMnGWk2OgYGBgeH2h28MqgJcGPJrLt5jkORkYbBWk2OY/OYTcXkZH9CXl8BqEU4D+a00GBgYGBhqe04x+Kr8wUxKd/4wbC+BqGE4dor4SPFV4cKdPu98wxrTWBM2tuQAM4CQOiYGKgO8kfLgAyT5KAgIYIgxMLBh1cOEKwx1RX5hGIIwjIFBV+QX1uqB6l5mJLZy+vzqASM2MXR9ADSSgAg6X939AAAAAElFTkSuQmCC'],
  "crew_dc_w610santa": ['iVBORw0KGgoAAAANSUhEUgAAABoAAAAhCAYAAADH97ugAAABOUlEQVR42mNgGAWjYBQMKOAVU/jPK6bwnxi1TJRYspuLi2E3FxcDMZaxkGIwMfKfXz1gJMsimAG7ubgw5Fy/fYOLP793hYGBgYFBUknnPzbLWIgJHlxgNxcXg+u3b0SFCCO5lmDzHdlBp3PlFPGpQ0kHpyUELbq6toVBXV6CoB03H76gLHkjW6IY2Igih8wnxjF44wiWkpDBlzVrGHhCQlDEJJV08MYPXovwWUaqJQSD7vOrB4wwgyixhKBFhEoDUoogquYjfD4jqlC98fM7SeJkZ1hXJR2G3Vjkc//+Z3gOy9R44pKgRX/OzIGzg39/ZWBgYGB4slGEQcb/DTzkkdWQFUeESm5iyziikzcugwmpo1oNSyqgm0UE44iPFTUvfvrNyIBNjKI4opuPsBVDn189YMQmNmjagAAcAIuEFf6RkwAAAABJRU5ErkJggg==',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABHklEQVR42r2TP0oDQRSHvwlrMxArCS4Ixm1s5gBeIK0igrfwELmBB0iRK1jvDYLlFlYSwaAEK7OuSJS1Wp1s5o0zKvnBFm8e+/H+/B5Eqtvr191ev5bySSws1xqAo98AfZU0ucV8qoKAdjW2BlVFrjUPtwUAaWZqG9qJgQHkWjOoKrErFQNrVxrcshoec7i/6yeeX67BxJYb2MHpcOW9HQdboyzLle9xPF57kxygJGizRZfSzDjbFVtezKcqzYwI8ymJNfRPl/In2wRv2aebt1dv3gk0xQRTTJw/XHzUYk6c4fv1CICz5QsA91c77J08fU2pyUfZxl5A6Py8tnHdbYg6/LPElre3vq34vFTYMcBsdqc2UmEiztC6lnbs0yeQL5H+nq4s1AAAAABJRU5ErkJggg=='],
  "crew_dc_w612rudolph": ['iVBORw0KGgoAAAANSUhEUgAAABoAAAAhCAYAAADH97ugAAABWElEQVR42mNgGAWjYBTQDPCKKfw/MSvqPzJNijw6YCJk4e4WKwbXmmNY5VxrjjHsbrEiyuF4LUK3gFdM4T8M41OHDTASCj4YO9cE002Tz/yDsz+/esBIkUXYLMBmISGLmCi1BOZbQomBBZ/kg1dfGKb1VBG0KKukjcFXjoFh2SsyE0N+bhJRPsrPTWLY/IiL/FSnLi8BZysGNqLIIfOR1ZGdj2Dg/vp6BgYGBoYfabMZ+E/9gvOJBTgt+vzqAaNs2AQM8QvfvjJ8NGNDEZMNm0BZ8kbOS49XFWDIwRxCyBKiM2ytCx9eQ5r3fCLfR7xiCv+RLQjLK8JQs2pSH9GWEZUYnrz7RpI4RamOUoA36GAJQDZsAkOwBqaatTcQiYRQyqM4MTTv+URUysMbdNg0wwwmpG7A4mjgEwMsjmRZPqCIPf4jwIBNjKI4opuP0NsNsIjHJjZo2okAL+ydQaqI6mwAAAAASUVORK5CYII=',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABKUlEQVR42mNgQAO8Ygr/T8yK+s8rpvCfV0zhP7ocsjwDFsDEgAPsbrEiSRyvga41xzBchewiZHl0wIhNEKY51wTTvsln/jEwMDAwfH71gJEkL2MzDJ84TgN5xRT+E9KUa8LEgCtSWLAJ+oeHMajLS+A08ObDFwyTz6wgPlJghikGNqKIw/j4LMPrt/vr6xkYGBgYfqTNZuA/9QvOJykMP796wCgbNgFF7MK3rwwfzdjgfNmwCThjmRGXTbxiCv8fryrAEMdnGMF0WOvCh1VT855PxLuQV0zhP8ygsLwiDA2rJvXhNZSJgcqA6gYy4ouMgroJGBomNBXgjRySI6V5zyfSCwd0xTBDcMnTNwxhXpZl+QDnP/4jwIDOJ7k8pKoLkSMGFmbofFz6AHkpgZ8NivfRAAAAAElFTkSuQmCC'],
  "crew_oc_x641frost": ['iVBORw0KGgoAAAANSUhEUgAAABoAAAAhCAYAAADH97ugAAAByElEQVR42u1WP0vDQBx9lQ4GDOKStqIlLZVCwXbq5OZQcBVHByn9HIrOIn4AkQ4FFxEcdOjgpEvrYodiaTBtENt0cKlYt3NoL6b5c7kaFYc+CLl79+Ne3u8eR4ApppjCLwKsRVGSCQB0NBWRaAysMUVTU7Ey4vq9lrH/jNeXdDSVOTZzTU3F8a2OponjFvIS/NHWuW1ubRurdcFJnLitRaIx9HutgCjJ5KywahNhtk6UZMLboo6mjrl3AtPR1f1QKJMIu9Y8KF0AwMnFDQqb6651nmFgifCscwnRTXY+BCRDgsFb55lEmOmGKwwAUJwdoKEPx8mQgKL+NeeFq6N+rxXIplM2vqEPbFw2nbKlbCJHIzECANVa3VHAKcoTnxGNrNJWsTAv2B6lrSKeL3lGm+lIlGQSz5cAALn9O4Mv762NzQEgni/h6XSbfNsRxatSMUTMb8r7jrcV1InVEUW1VsfGYWWyOIqSTB6770SUZKIPCFneOhp7i5JMaI31cTozrtt7cSnlWvPyXDeSJ0oyOcjNYbf8xn+pusWWbuxV5+uM/ODPhIJeZ2S9EbLpFC6vz60c8WrfzL/43bL+N5jT5RQGM88TkF/BJ/Xx7Vw6ew0MAAAAAElFTkSuQmCC',
   'iVBORw0KGgoAAAANSUhEUgAAABQAAAAWCAYAAADAQbwGAAABiklEQVR42r2Uv0vDQBTHvykdGjCIS6qiEotSKFinTt0L7o4OpfhHOFl0Fv8E6RBwcXHQobi6qIsOUjGYtIgmGVxamm7PpZcm17uYLD44cvny8sm79+MAgWm6QZpu0GhCsSe/13SD3Mg7ZMY+jC5eY7CjOzeEAkAOKe17YKfyU2QRykArG5ux9/eBje2pNvQdJZ81IqYz8OXhTggTHlnTDUpzPJmPMMKbJxu7W8uJwGfLFerCojBYc6KGWnOiolxU53xSAZl1CgEAoFxU0SkEePOCP1MxBxz6jlKrVmKaCMT7JOZwCiUAeHx5FYKGvqOIpiOX1IdW38bSohpbVt9GqWVCNmp5EazUMgEAjZN7AEC3XQ/3zEotEx8XB9mK8mM9oNuuh1CmZSoKbywyPkKW372z5B9A0w3quWPSdIO8gMgLiNb3z8kLZtdUzx3HVjSfiZfD6pq4Nb4+Z5U/bSzguDuSz3J00EUAmU/qHGa1vOzI0YauVSu4vr3iG5z+JUIlqdrRfPGTwWssp7/+QPTzvj3SnQAAAABJRU5ErkJggg==']
 };
 // crew whose card add-on draws its own frame (they call K604.draw, so they get the new art there)
 const OWN = new Set(['crew_oc_x641frost', 'crew_dc_w610santa', 'crew_dc_w612rudolph', 'crew_x636greg', 'crew_x638clampus']);
 const SIL = '#2a3a44';
 const IMG = {};   // id -> { card, cardS, icon, iconS }
 let left = 0;
 const cv = (w, h) => { const c = D.createElement('canvas'); c.width = w; c.height = h; return c; };
 const silOf = src => { const c = cv(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = SIL; x.fillRect(0, 0, c.width, c.height); return c; };
 function load(id) {
  const [cb, ib] = ART[id], o = IMG[id] = {};
  [['card', cb], ['icon', ib]].forEach(([k, b]) => {
   left++;
   const im = new Image();
   im.onload = () => { try { const c = cv(im.width, im.height), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0); c.__x647 = 1; const cs = silOf(c); cs.__x647 = 1; o[k] = c; o[k + 'S'] = cs; } catch (e) { fail('img', e); } if (--left === 0) ready(); };
   im.onerror = () => { fail('img', id); if (--left === 0) ready(); };
   im.src = 'data:image/png;base64,' + b;
  });
 }
 Object.keys(ART).forEach(load);
 const BY = () => (Wn.V17 && V17.BY) || {};
 const has = id => !!(IMG[id] && IMG[id].card && BY()[id]);
 const NAME = new Map();
 const names = () => { if (NAME.size) return NAME; for (const id in ART) { const it = BY()[id]; if (it && it.n) NAME.set(String(it.n).toUpperCase().trim(), id); } return NAME; };

 /* ---------- CARD: K604.draw gets the new art for any crew spec ---------- */
 function cardArt(id, sil) { const o = IMG[id]; return o ? (sil ? o.cardS : o.card) : null; }
 LOG.art = (id, sil) => (off() ? null : cardArt(id, sil));   // v650crewlob: the crew member's front sprite (card art canvas) for the lobby crew stop
 function specId(s) {
  if (!s) return null;
  const crewish = s.kind === 'crew' || s.kind === 'x636c' || /CREW/.test(String(s.label || ''));
  if (!crewish) return null;
  return names().get((String(s.first || '') + ' ' + String(s.last || '')).toUpperCase().trim()) || null;
 }
 function hookDraw() {
  const K = Wn.K604; if (!K || typeof K.draw !== 'function' || K.draw.__x647) return !!(K && K.draw && K.draw.__x647);
  const d0 = K.draw;
  const d1 = function (s) {
   try { if (!off() && s && !(s.art && s.art.__x647)) { const id = specId(s), a = id && has(id) ? cardArt(id, !!s.sil) : null; if (a) s = Object.assign({}, s, { art: a, artFeet: 1, artKey: null }); } } catch (e) { fail('draw', e); }
   return d0.apply(this, [s].concat([].slice.call(arguments, 1)));
  };
  d1.__x647 = 1; K.draw = d1; return true;
 }
 // plain crew cards: redraw the face like the collab add-ons do (same K604 spec, frame, text; new art)
 const CU = new Map();
 function idOfEl(el) { const nm = String(el.getAttribute('aria-label') || '').toUpperCase().trim(); return names().get(nm) || null; }
 function fixCard(el) {
  try {
   if (!el || !el.classList || !el.classList.contains('k604')) return;
   const k = el.getAttribute('data-k604') || ''; if (k.indexOf('crew|') !== 0) return;
   if (el.classList.contains('x641xc') || el.classList.contains('x636cc') || el.classList.contains('x638xc')) return;
   const id = idOfEl(el); if (!id || OWN.has(id) || !has(id)) return;
   const im = el.querySelector(':scope > img.k604i'); if (!im) return;
   if (off()) { if (el.__x647o && im.getAttribute('src') !== el.__x647o) { im.src = el.__x647o; } if (el.classList.contains('x647c')) el.classList.remove('x647c'); return; }
   const sil = el.classList.contains('lk'), key = id + (sil ? 's' : 'n') + '|' + k;
   let u = CU.get(key);
   if (!u) {
    const K = Wn.K604; if (!K || !K.specOf || !K.draw) return;
    const s = K.specOf(el); if (!s) return;
    s.art = cardArt(id, sil); s.artFeet = 1; s.artKey = null;
    u = K.draw(s).toDataURL(); CU.set(key, u); LOG.cards++;
   }
   const cur = im.getAttribute('src');
   if (cur !== u) { if (cur && cur.indexOf('data:') === 0 && !el.classList.contains('x647c')) el.__x647o = cur; im.src = u; }
   if (!el.classList.contains('x647c')) el.classList.add('x647c');
  } catch (e) { fail('card', e); }
 }
 /* ---------- ICON: repaint the game's cached icon canvases in place ---------- */
 function paintIcons() {
  if (!Wn.V17 || typeof V17.icon !== 'function') return;
  for (const id in ART) {
   if (!has(id)) continue;
   for (const sil of [false, true]) {
    let c = null; try { c = V17.icon(id, sil); } catch (e) {}
    if (!c || !c.getContext) continue;
    const x = c.getContext('2d');
    if (!off() && !c.__x647) {
     if (!c.__x647o) { const o = cv(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); c.__x647o = o; }
     const a = sil ? IMG[id].iconS : IMG[id].icon;
     c.width = 20; c.height = 22; const x2 = c.getContext('2d'); x2.imageSmoothingEnabled = false; x2.drawImage(a, 0, 0);
     c.__x647 = 1; LOG.icons++;
    } else if (off() && c.__x647 && c.__x647o) {
     const o = c.__x647o; c.width = o.width; c.height = o.height; const x2 = c.getContext('2d'); x2.imageSmoothingEnabled = false; x2.drawImage(o, 0, 0); c.__x647 = 0;
    }
   }
  }
 }
 /* ---------- SIDELINE: the crew spot next to the bench ---------- */
 function hookSide() {
  if (!Wn.V17 || typeof V17.drawSidelineCrew18 !== 'function' || V17.drawSidelineCrew18.__x647) return;
  const d0 = V17.drawSidelineCrew18;
  const d1 = function (ctx) {
   let list = null; try { list = V17.sidelineCrew18 ? V17.sidelineCrew18() : null; } catch (e) {}
   if (off() || !list || !list.length || !ctx || typeof ctx.drawImage !== 'function') return d0.apply(this, arguments);
   const own = Object.prototype.hasOwnProperty.call(ctx, 'drawImage'), di = ctx.drawImage; let n = 0, lk = '';
   ctx.drawImage = function (img, a, b, w, h) {
    try {
     if (arguments.length === 5 && img && img.width) {   // one call per crew (raw 20x22, or K604's bench-scaled sprite)
      let cur = list; try { cur = V17.sidelineCrew18() || list; } catch (e) {}   // the crew being drawn right now (v600crew74 draws one list per bench)
      const key = cur.map(q => q.id).join(','); if (key !== lk) { lk = key; n = 0; }
      const c = cur[n++], o = c && IMG[c.id];
      if (o && o.icon && BY()[c.id]) {
       LOG.side++;
       if (w === 20 && h === 22) return di.call(this, o.icon, a, b, 20, 22);
       const k = typeof PSC === 'number' ? PSC : .6, w2 = Math.round(20 * k), h2 = Math.round(22 * k);
       return di.call(this, o.icon, Math.round(a + w / 2 - w2 / 2), Math.round(b + h - h2), w2, h2);
      }
     }
    } catch (e) { fail('side', e); }
    return di.apply(this, arguments);
   };
   try { return d0.apply(this, arguments); } finally { if (own) ctx.drawImage = di; else delete ctx.drawImage; }
  };
  d1.__x647 = 1; for (const k in d0) try { d1[k] = d0[k]; } catch (e) {} V17.drawSidelineCrew18 = d1;
 }
 /* ---------- wiring ---------- */
 let mo = null;
 function scanCards() { try { D.querySelectorAll('.k604').forEach(fixCard); } catch (e) { fail('scan', e); } }
 function ready() {
  LOG.ready = true;
  try { hookDraw(); hookSide(); paintIcons(); } catch (e) { fail('ready', e); }
  try {
   if (!mo && typeof MutationObserver === 'function' && D.body) {
    mo = new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (!t || t.nodeType !== 1) continue; if (m.type === 'attributes') fixCard(t.tagName === 'IMG' ? t.parentNode : t); else for (const nd of m.addedNodes) if (nd.nodeType === 1) { if (nd.classList && nd.classList.contains('k604')) fixCard(nd); if (nd.querySelectorAll) nd.querySelectorAll('.k604').forEach(fixCard); } } });
    mo.observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-k604', 'src'] });
   }
  } catch (e) { fail('mo', e); }
  scanCards();
 }
 let lastOff = off();
 setInterval(() => { try { if (!LOG.ready) return; hookDraw(); hookSide(); paintIcons(); const o = off(); if (o !== lastOff) { lastOff = o; scanCards(); } } catch (e) { fail('tick', e); } }, 1000);
})();
