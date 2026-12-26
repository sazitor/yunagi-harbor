#!/bin/sh
# src/ の各ファイルをつないで、1枚の index.html を作る
cd "$(dirname "$0")" || exit 1
{ cat a_head.html b_tex.js c_mat.js d_town.js d2_rooms.js d3_tower.js f8_props_data.js f8_props.js f0_rec.js f0b_note.js e_main.js f_battle.js f1_slash.js f3_foes.js f3b_flesh.js f3c_howl.js f3d_eater.js f3e_draw.js f3g_fx.js f4_items.js f5_mage.js f6_bgm.js f7_guard.js f9_ult.js f2_bells.js g0_sword.js g1_model.js g_hero.js; printf '</script>\n</body></html>\n'; } > ../index.html
