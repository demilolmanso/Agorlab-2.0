// PIEZAS VRM: el catálogo del creador y cómo se combinan las piezas en un solo personaje.
// Arma un personaje VRM con las piezas del proyecto CharacterStudio (M3), que se bajan de su propio lugar en GitHub recién cuando hacen falta:
// acá no viene ninguna. La idea de ordenar la ropa por capas y sacar lo que queda tapado también es de ahí (código MIT, Atlas Foundation).
// Cada pieza se cocina una vez y queda guardada en el navegador. Combinarlas da un personaje común, como los que se suben.
MOTOR.pieza('vrm-piezas', ['vrm', 'vrm-guardarropa']);

const CASA = 'https://raw.githubusercontent.com/memelotsqui/character-assets/c8b5d6f9b4f6e20480e66d5a17198cdc52f2158f/';
// por persona y parte: [id, nombre, archivo, capa, distancias, tipo, texturas de color, fotitos]
const CATALOGO = JSON.parse(
  '{"drophunter":{"head":[["buns","Rodetes","head/buns.vrm",-1,[0.03,0.03],"","","head/buns.png"],["curledbangs","Con flequillo","head/curledbangs.vrm",-1,[0.03,0.03],"","","head/curledbangs.png"],["dreds","Rastas","head/dreds.vrm",-1,[0.03,0.03],"","","head/dreds.png"],["longspike","Largo en puntas","head/longspike.vrm",-1,[0.03,0.03],"","","head/longspike.png"],["ponytail","Cola","head/ponytail.vrm",-1,[0.03,0.03],"","","head/ponytail.png"],["short","Corto","head/short.vrm",-1,[0.03,0.03],"","","head/short.png"],["shortband","Con vincha","head/shortband.vrm",-1,[0.03,0.03],"","","head/shortband.png"],["shortcurve","Con onda","head/shortcurve.vrm",-1,[0.03,0.03],"","","head/shortcurve.png"],["straight","Lacio","head/straight.vrm",-1,[0.03,0.03],"","","head/straight.png"],["swept","Al costado","head/swept.vrm",-1,[0.03,0.03],"","","head/swept.png"]],"body":[["0","Fitness body","body/drophunter.vrm",0,[0.01,0.001],"",[["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor_alt.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png"],["_textureCollections/skin/ArmSleeves_Original.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png"],["_textureCollections/skin/KneeHighs_Original.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png"],["_textureCollections/skin/ThighHighs_Original.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png"],["_textureCollections/skin/ArmSleeves_Tone_1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png"],["_textureCollections/skin/KneeHighs_Tone_1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png"],["_textureCollections/skin/ThighHighs_Tone_1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png"],["_textureCollections/skin/ArmSleeves_Tone_2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png"],["_textureCollections/skin/KneeHighs_Tone_2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png"],["_textureCollections/skin/ThighHighs_Tone_2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png"],["_textureCollections/skin/ArmSleeves_Tone_3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png"],["_textureCollections/skin/KneeHighs_Tone_3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png"],["_textureCollections/skin/ThighHighs_Tone_3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png"],["_textureCollections/skin/ArmSleeves_Tone_4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png"],["_textureCollections/skin/KneeHighs_Tone_4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png"],["_textureCollections/skin/ThighHighs_Tone_4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png"]],["body/skin/original.png","body/skin/original-gloves.png","body/skin/original-socks.png","body/skin/original-long-socks.png","body/skin/skin1.png","body/skin/skin1-gloves.png","body/skin/skin1-socks.png","body/skin/skin1-long-socks.png","body/skin/skin2.png","body/skin/skin2-gloves.png","body/skin/skin2-socks.png","body/skin/skin2-long-socks.png","body/skin/skin3.png","body/skin/skin3-gloves.png","body/skin/skin3-socks.png","body/skin/skin3-long-socks.png","body/skin/skin4.png","body/skin/skin4-gloves.png","body/skin/skin4-socks.png","body/skin/skin4-long-socks.png"]]],"eyes":[["regulareyes","Regular Eyes","eyes/regulareyes.vrm",-1,[0.03,0.03],"",[["_textureCollections/eyes/IMG_2817.png"],["_textureCollections/eyes/IMG_2818.png"],["_textureCollections/eyes/IMG_2819.png"],["_textureCollections/eyes/IMG_2820.png"],["_textureCollections/eyes/IMG_2821.png"],["_textureCollections/eyes/IMG_2822.png"],["_textureCollections/eyes/IMG_2823.png"],["_textureCollections/eyes/IMG_2824.png"],["_textureCollections/eyes/IMG_2826.png"],["_textureCollections/eyes/IMG_2827.png"],["_textureCollections/eyes/IMG_2828.png"],["_textureCollections/eyes/IMG_2829.png"],["_textureCollections/eyes/IMG_2830.png"],["_textureCollections/eyes/IMG_2831.png"],["_textureCollections/eyes/IMG_2833.png"],["_textureCollections/eyes/IMG_2834.png"],["_textureCollections/eyes/IMG_2836.png"],["_textureCollections/eyes/IMG_2837.png"],["_textureCollections/eyes/IMG_2838.png"],["_textureCollections/eyes/IMG_2839.png"],["_textureCollections/eyes/IMG_2840.png"],["_textureCollections/eyes/IMG_2841.png"],["_textureCollections/eyes/IMG_2842.png"],["_textureCollections/eyes/IMG_2843.png"],["_textureCollections/eyes/IMG_2844.png"],["_textureCollections/eyes/IMG_2845.png"],["_textureCollections/eyes/IMG_2846.png"],["_textureCollections/eyes/IMG_2847.png"],["_textureCollections/eyes/IMG_2848.png"],["_textureCollections/eyes/IMG_2849.png"],["_textureCollections/eyes/IMG_2850.png"],["_textureCollections/eyes/IMG_2851.png"],["_textureCollections/eyes/IMG_2853.png"],["_textureCollections/eyes/IMG_2854.png"],["_textureCollections/eyes/IMG_2855.png"]],["eyes/color/eyes-icon0.png","eyes/color/eyes-icon1.png","eyes/color/eyes-icon2.png","eyes/color/eyes-icon3.png","eyes/color/eyes-icon4.png","eyes/color/eyes-icon5.png","eyes/color/eyes-icon6.png","eyes/color/eyes-icon7.png","eyes/color/eyes-icon8.png","eyes/color/eyes-icon9.png","eyes/color/eyes-icon10.png","eyes/color/eyes-icon11.png","eyes/color/eyes-icon12.png","eyes/color/eyes-icon13.png","eyes/color/eyes-icon14.png","eyes/color/eyes-icon15.png","eyes/color/eyes-icon16.png","eyes/color/eyes-icon17.png","eyes/color/eyes-icon18.png","eyes/color/eyes-icon19.png","eyes/color/eyes-icon20.png","eyes/color/eyes-icon21.png","eyes/color/eyes-icon22.png","eyes/color/eyes-icon23.png","eyes/color/eyes-icon24.png","eyes/color/eyes-icon25.png","eyes/color/eyes-icon26.png","eyes/color/eyes-icon27.png","eyes/color/eyes-icon28.png","eyes/color/eyes-icon29.png","eyes/color/eyes-icon30.png","eyes/color/eyes-icon31.png","eyes/color/eyes-icon32.png","eyes/color/eyes-icon33.png","eyes/color/eyes-icon34.png"]]],"outer":[["halfjacket","Media campera","outer/halfjacket.vrm",-1,[0.03,0.03],"","_textureCollections/Jacket Outfit 9/jacket_","outer/halfjacket/Half Jacket-icon"],["jacket","Campera","outer/jacket.vrm",4,[0.03,0.03],"","_textureCollections/Jacket Outfit 5/jacket_","outer/jacket/Jacket-icon"],["shortjacket","Campera corta","outer/shortjacket.vrm",-1,[0.03,0.03],"","_textureCollections/Jacket Outfit 3/jacket_","outer/shortjacket/Short Jacket-icon"]],"chest":[["croptop","Top corto","chest/croptop.vrm",1,[0.01,0.03],"","_textureCollections/Top Outfit 6/top_","chest/croptop/Croptop-icon"],["hoodie","Buzo","chest/hoodie.vrm",3,[0.01,0.03],"hoodie","_textureCollections/Jacket Outfit 10/jacket_","chest/hoodie/Hoodie-icon"],["jumpsuittop","Enterito, arriba","chest/jumpsuittop.vrm",2,[0.01,0.03],"","_textureCollections/Topsuit Outfit 9/topsuit_","chest/jumpsuittop/Jumpsuit Top-icon"],["lightshirt","Remera liviana","chest/lightshirt.vrm",1,[0.06,0.06],"","_textureCollections/Top Outfit 8/top_","chest/lightshirt/Light Shirt-icon"],["shirt","Remera","chest/shirt.vrm",3,[0.01,0.03],"","_textureCollections/Shirt Outfit 3/shirt_","chest/shirt/Shirt-icon"],["sweater","Suéter","chest/sweater.vrm",3,[0.01,0.03],"","_textureCollections/Sweater Outfit 4/swater_","chest/sweater/Sweater-icon"],["tanktop","Musculosa","chest/tanktop.vrm",1,[0.01,0.03],"","_textureCollections/Tanktop Outfit 4/tanktop_","chest/tanktop/Tanktop-icon"],["tuckedshirt","Remera adentro","chest/tuckedshirt.vrm",1,[0.02,0.03],"","_textureCollections/Shirt Outfit 1/shirt_","chest/tuckedshirt/Tucked Shirt-icon"],["dress","Vestido","chest/dress.vrm",4,[0.03,0.03],"solo","_textureCollections/Dress Outfit 2/dress_","chest/dress/Dress-icon"],["fulljacket","Campera larga","chest/fulljacket.vrm",4,[0.03,0.03],"solo","_textureCollections/Jacket Outfit 7/jacket_","chest/fulljacket/Full Jacket-icon"]],"legs":[["cargopants","Cargo","legs/cargopants.vrm",2,[0.03,0.03],"pants","_textureCollections/Pants Outfit 8/pants_","legs/cargopants/Cargo Pants-icon"],["doublebeltpants","Doble cinto","legs/doublebeltpants.vrm",2,[0.03,0.03],"pants","_textureCollections/Pants Outfit 6/pants_","legs/doublebeltpants/Double Belt Pants-icon"],["jumpsuitpants","Enterito, abajo","legs/jumpsuitpants.vrm",2,[0.03,0.03],"pants","_textureCollections/Pants Outfit 9/pants_","legs/jumpsuitpants/Jumpsuit Pants-icon"],["abovekneeshorts","Bermuda","legs/abovekneeshorts.vrm",2,[0.03,0.03],"shorts","_textureCollections/Shorts Outfit 10/shorts_","legs/abovekneeshorts/Above Knee Shorts-icon"],["casualshorts","Short","legs/casualshorts.vrm",2,[0.03,0.03],"shorts","_textureCollections/Shorts Outfit 7/shorts_","legs/casualshorts/Casual Shorts-icon"],["skirt","Pollera","legs/skirt.vrm",2,[0.03,0.03],"shorts","_textureCollections/Skirt Outfit 3/skirt_","legs/skirt/Skirt-icon"],["sportshorts","Deportivo","legs/sportshorts.vrm",2,[0.03,0.03],"shorts","_textureCollections/Short Outfit 4/short_","legs/sportshorts/Sport Shorts-icon"],["sportshortswithanklebands","Con tobilleras","legs/sportshortswithanklebands.vrm",2,[0.03,0.03],"shorts","_textureCollections/Shorts Outfit 5/shorts_","legs/sportshortswithanklebands/Sport Shorts With Ankle Bands-icon"],["waistshorts","Tiro alto","legs/waistshorts.vrm",2,[0.03,0.03],"shorts","_textureCollections/Shorts Outfit 1/shorts_","legs/waistshorts/Waist Shorts-icon"]],"feet":[["designertallboots","Botas de diseño","feet/designertallboots.vrm",4,[0.03,0.03],"boots","_textureCollections/Boots Outfit 7/boots_","feet/designertallboots/Designer Tall Boots-icon"],["tallboots","Botas altas","feet/tallboots.vrm",4,[0.03,0.03],"boots","_textureCollections/Boots Outfit 2/boots_","feet/tallboots/Tall Boots-icon"],["designershoes","Con medias","feet/designershoes.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 5/socks_","feet/designershoes/Designer Shoes-icon"],["dressboots2","Borcegos altos","feet/dressboots2.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 8/shoes_","feet/dressboots2/Dress Boots 2-icon"],["dressboots","Borcegos","feet/dressboots.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 6/shoes_","feet/dressboots/Dress Boots-icon"],["hightop","Botitas","feet/hightop.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 3/shoes_","feet/hightop/High Top-icon"],["shortboots","Botas cortas","feet/shortboots.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 8/shoes_","feet/shortboots/Short Boots-icon"],["sneakers","Zapatillas","feet/sneakers.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 1/shoes_","feet/sneakers/Sneakers-icon"],["tennisshoes","De tenis","feet/tennisshoes.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoe Outfit 4/shoe_","feet/tennisshoes/Tennis Shoes-icon"],["thinshoe","Finitas","feet/thinshoe.vrm",1,[0.03,0.03],"shoes","_textureCollections/Shoes Outfit 9/shoes_","feet/thinshoe/Thin Shoe-icon"]],"accessories":[["hipbelt","Cinturón","accessories/hipbelt.vrm",-1,[0.03,0.03],"","_textureCollections/Belt Outfit 3/belt_","accessories/hipbelt/Hip Belt-icon"],["legstrapandcompress","Tiras en la pierna","accessories/legstrapandcompress.vrm",-1,[0.03,0.03],"accessory_bottom","_textureCollections/Leg Outfit 1/leg_","accessories/legstrapandcompress/Leg Strap And Compress-icon"]]},"neurohacker":{"head":[["hair1","Peinado 1","head/hair1.vrm",1,[0.03,0.03],"","","head/hair1.png"],["hair2","Peinado 2","head/hair2.vrm",1,[0.03,0.03],"","","head/hair2.png"],["hair3","Peinado 3","head/hair3.vrm",1,[0.03,0.03],"","","head/hair3.png"],["hair4","Peinado 4","head/hair4.vrm",1,[0.03,0.03],"","","head/hair4.png"],["hair5","Peinado 5","head/hair5.vrm",1,[0.03,0.03],"","","head/hair5.png"],["braided","Trenzas","head/braided.vrm",1,[0.03,0.03],"","","head/braided.png"],["short","Corto","head/short.vrm",1,[0.03,0.03],"","","head/short.png"],["hairshort","Muy corto","head/hairshort.vrm",1,[0.03,0.03],"short","","head/hairshort.png"],["straight","Lacio","head/straight.vrm",1,[0.03,0.03],"","","head/straight.png"],["straightdown","Lacio caído","head/straightdown.vrm",1,[0.03,0.03],"","","head/straightdown.png"]],"body":[["0","Fitness body","body/neurohacker.vrm",0,[0.03,0.001],"",[["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor_alt.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png","_textureCollections/skin/original_mouth.png"],["_textureCollections/skin/ArmSleeves_Original.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png","_textureCollections/skin/original_mouth.png"],["_textureCollections/skin/KneeHighs_Original.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png","_textureCollections/skin/original_mouth.png"],["_textureCollections/skin/ThighHighs_Original.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor_alt.png","_textureCollections/skin/original_mouth.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png","_textureCollections/skin/skin1_mouth.png"],["_textureCollections/skin/ArmSleeves_Tone_1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png","_textureCollections/skin/skin1_mouth.png"],["_textureCollections/skin/KneeHighs_Tone_1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png","_textureCollections/skin/skin1_mouth.png"],["_textureCollections/skin/ThighHighs_Tone_1.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor1.png","_textureCollections/skin/skin1_mouth.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png","_textureCollections/skin/skin2_mouth.png"],["_textureCollections/skin/ArmSleeves_Tone_2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png","_textureCollections/skin/skin2_mouth.png"],["_textureCollections/skin/KneeHighs_Tone_2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png","_textureCollections/skin/skin2_mouth.png"],["_textureCollections/skin/ThighHighs_Tone_2.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor2.png","_textureCollections/skin/skin2_mouth.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png","_textureCollections/skin/skin3_mouth.png"],["_textureCollections/skin/ArmSleeves_Tone_3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png","_textureCollections/skin/skin3_mouth.png"],["_textureCollections/skin/KneeHighs_Tone_3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png","_textureCollections/skin/skin3_mouth.png"],["_textureCollections/skin/ThighHighs_Tone_3.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor3.png","_textureCollections/skin/skin3_mouth.png"],["_textureCollections/skin/Anime_Proj_base_NoClothes_skin_BaseColor4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png","_textureCollections/skin/skin4_mouth.png"],["_textureCollections/skin/ArmSleeves_Tone_4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png","_textureCollections/skin/skin4_mouth.png"],["_textureCollections/skin/KneeHighs_Tone_4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png","_textureCollections/skin/skin4_mouth.png"],["_textureCollections/skin/ThighHighs_Tone_4.png","_textureCollections/skin/Anime_Proj_base_NoClothes_Face_BaseColor4.png","_textureCollections/skin/skin4_mouth.png"]],["body/skin/original.png","body/skin/original-gloves.png","body/skin/original-socks.png","body/skin/original-long-socks.png","body/skin/skin1.png","body/skin/skin1-gloves.png","body/skin/skin1-socks.png","body/skin/skin1-long-socks.png","body/skin/skin2.png","body/skin/skin2-gloves.png","body/skin/skin2-socks.png","body/skin/skin2-long-socks.png","body/skin/skin3.png","body/skin/skin3-gloves.png","body/skin/skin3-socks.png","body/skin/skin3-long-socks.png","body/skin/skin4.png","body/skin/skin4-gloves.png","body/skin/skin4-socks.png","body/skin/skin4-long-socks.png"]]],"eyes":[["regulareyes","Regular Eyes","eyes/regulareyes.vrm",-1,[0.03,0.03],"",[["_textureCollections/eyes/IMG_2857.png"],["_textureCollections/eyes/IMG_2858.png"],["_textureCollections/eyes/IMG_2859.png"],["_textureCollections/eyes/IMG_2860.png"],["_textureCollections/eyes/IMG_2861.png"],["_textureCollections/eyes/IMG_2862.png"],["_textureCollections/eyes/IMG_2863.png"],["_textureCollections/eyes/IMG_2864.png"],["_textureCollections/eyes/IMG_2865.png"],["_textureCollections/eyes/IMG_2866.png"],["_textureCollections/eyes/IMG_2867.png"],["_textureCollections/eyes/IMG_2868.png"],["_textureCollections/eyes/IMG_2869.png"],["_textureCollections/eyes/IMG_2870.png"],["_textureCollections/eyes/IMG_2871.png"],["_textureCollections/eyes/IMG_2872.png"],["_textureCollections/eyes/IMG_2874.png"],["_textureCollections/eyes/IMG_2875.png"],["_textureCollections/eyes/IMG_2876.png"],["_textureCollections/eyes/IMG_2877.png"],["_textureCollections/eyes/IMG_2878.png"],["_textureCollections/eyes/IMG_2879.png"],["_textureCollections/eyes/IMG_2880.png"],["_textureCollections/eyes/IMG_2881.png"],["_textureCollections/eyes/IMG_2882.png"],["_textureCollections/eyes/IMG_2883.png"],["_textureCollections/eyes/IMG_2884.png"],["_textureCollections/eyes/IMG_2885.png"],["_textureCollections/eyes/IMG_2886.png"],["_textureCollections/eyes/IMG_2887.png"],["_textureCollections/eyes/IMG_2888.png"],["_textureCollections/eyes/IMG_2889.png"]],["eyes/color/eyes-icon0.png","eyes/color/eyes-icon1.png","eyes/color/eyes-icon2.png","eyes/color/eyes-icon3.png","eyes/color/eyes-icon4.png","eyes/color/eyes-icon5.png","eyes/color/eyes-icon6.png","eyes/color/eyes-icon7.png","eyes/color/eyes-icon8.png","eyes/color/eyes-icon9.png","eyes/color/eyes-icon10.png","eyes/color/eyes-icon11.png","eyes/color/eyes-icon12.png","eyes/color/eyes-icon13.png","eyes/color/eyes-icon14.png","eyes/color/eyes-icon15.png","eyes/color/eyes-icon16.png","eyes/color/eyes-icon17.png","eyes/color/eyes-icon18.png","eyes/color/eyes-icon19.png","eyes/color/eyes-icon20.png","eyes/color/eyes-icon21.png","eyes/color/eyes-icon22.png","eyes/color/eyes-icon23.png","eyes/color/eyes-icon24.png","eyes/color/eyes-icon25.png","eyes/color/eyes-icon26.png","eyes/color/eyes-icon27.png","eyes/color/eyes-icon28.png","eyes/color/eyes-icon29.png","eyes/color/eyes-icon30.png","eyes/color/eyes-icon31.png"]]],"outer":[["longjacket","Tapado","outer/longjacket.vrm",4,[0.03,0.03],"","_textureCollections/outfit_4/outfit_4_","outer/longjacket/Longjacket-icon"],["robe","Capa","outer/robe.vrm",4,[0.03,0.03],"","_textureCollections/outfit_5/outfit_5_","outer/robe/Robe-icon"]],"chest":[["combatvest","Chaleco táctico","chest/combatvest.vrm",2,[0.01,0.01],"","_textureCollections/outfit_3/outfit_3_","chest/combatvest/Combat Vest-icon"],["logotee","Con logo","chest/logotee.vrm",2,[0.01,0.01],"","_textureCollections/outfit_4/outfit_4_","chest/logotee/Logo Tee-icon"],["simpleshirt","Remera lisa","chest/simpleshirt.vrm",1,[0.01,0.01],"","_textureCollections/outfit_7/outfit_7_","chest/simpleshirt/Simple Shirt-icon"],["slottedshirt","Con tajos","chest/slottedshirt.vrm",2,[0.01,0.01],"","_textureCollections/outfit_2/outfit_2_","chest/slottedshirt/Slottedshirt-icon"],["sweater","Remera ajustada","chest/sweater.vrm",2,[0.01,0.01],"","_textureCollections/outfit_5/outfit_5_","chest/sweater/Sweater-icon"],["dressjacket","Saco","chest/dressjacket.vrm",1,[0.01,0.01],"solo","_textureCollections/outfit_8/outfit_8_","chest/dressjacket/Dressjacket-icon"],["dressrobe","Túnica","chest/dressrobe.vrm",3,[0.01,0.01],"solo","_textureCollections/outfit_10/outfit_10_","chest/dressrobe/Dressrobe-icon"],["fancysuit","Traje","chest/fancysuit.vrm",3,[0.01,0.01],"solo","_textureCollections/outfit_6/outfit_6_","chest/fancysuit/Fancy Suit-icon"],["fulljacket","Campera","chest/fulljacket.vrm",3,[0.01,0.01],"solo","_textureCollections/outfit_1/outfit_1_","chest/fulljacket/Fulljacket-icon"],["streetware","Urbano","chest/streetware.vrm",3,[0.01,0.01],"solo","_textureCollections/outfit_9/outfit_9_","chest/streetware/Streetware-icon"]],"legs":[["cargopants","Cargo","legs/cargopants.vrm",1,[0.03,0.03],"","_textureCollections/outfit_2/outfit_2_","legs/cargopants/Cargo Pants-icon"],["cargoshorts","Bermuda cargo","legs/cargoshorts.vrm",1,[0.03,0.03],"","_textureCollections/outfit_3/outfit_3_","legs/cargoshorts/Cargoshorts-icon"],["rolleduppants","Arremangado","legs/rolleduppants.vrm",1,[0.03,0.03],"","_textureCollections/outfit_1/outfit_1_","legs/rolleduppants/Rolleduppants-icon"],["shorts","Short","legs/shorts.vrm",1,[0.03,0.03],"","_textureCollections/outfit_5/outfit_5_","legs/shorts/Shorts-icon"],["shortsandsweats","Short y calzas","legs/shortsandsweats.vrm",1,[0.03,0.03],"","_textureCollections/outfit_8/outfit_8_","legs/shortsandsweats/Shortsandsweats-icon"],["streetpants","Urbano","legs/streetpants.vrm",1,[0.03,0.03],"","_textureCollections/outfit_9/outfit_9_","legs/streetpants/Streetpants-icon"],["suitpants","De vestir","legs/suitpants.vrm",1,[0.03,0.03],"","_textureCollections/outfit_6/outfit_6_","legs/suitpants/Suitpants-icon"],["tightjeans","Jean ajustado","legs/tightjeans.vrm",1,[0.03,0.03],"","_textureCollections/outfit_4/outfit_4_","legs/tightjeans/Tightjeans-icon"],["workingpants","De trabajo","legs/workingpants.vrm",1,[0.03,0.03],"","_textureCollections/outfit_7/outfit_7_","legs/workingpants/Working Pants-icon"]],"feet":[["boots","Botas","foot/boots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_8/outfit_8_","foot/boots/Boots-icon"],["dressshoes","De vestir","foot/dressshoes.vrm",1,[0.03,0.03],"","_textureCollections/outfit_6/outfit_6_","foot/dressshoes/Dressshoes-icon"],["fantasyboots","Fantasía","foot/fantasyboots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_9/outfit_9_","foot/fantasyboots/Fantasyboots-icon"],["hikingboots","De montaña","foot/hikingboots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_5/outfit_5_","foot/hikingboots/Hikingboots-icon"],["runningshoes","Para correr","foot/runningshoes.vrm",1,[0.03,0.03],"","_textureCollections/outfit_7/outfit_7_","foot/runningshoes/Runningshoes-icon"],["shroudedboots","Envueltas","foot/shroudedboots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_3/outfit_3_","foot/shroudedboots/Shroudedboots-icon"],["simpleshoes","Simples","foot/simpleshoes.vrm",1,[0.03,0.03],"","_textureCollections/outfit_1/outfit_1_","foot/simpleshoes/Simple Shoes-icon"],["sinchboots","Con tiras","foot/sinchboots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_4/outfit_4_","foot/sinchboots/Sinch Boots-icon"],["strapedboots","Con hebillas","foot/strapedboots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_2/outfit_2_","foot/strapedboots/Straped Boots-icon"],["tallboots","Botas altas","foot/tallboots.vrm",1,[0.03,0.03],"","_textureCollections/outfit_10/outfit_10_","foot/tallboots/Tallboots-icon"]],"accessories":[["bandolier","Bandolera","accessories/bandolier.vrm",-1,[0.03,0.03],"accessory_top","_textureCollections/outfit_2/outfit_2_","accessories/bandolier/Bandolier-icon"],["beltandbag","Riñonera","accessories/beltandbag.vrm",-1,[0.03,0.03],"","_textureCollections/outfit_3/outfit_3_","accessories/beltandbag/Beltandbag-icon"],["chestrig","Arnés","accessories/chestrig.vrm",-1,[0.03,0.03],"accessory_top","_textureCollections/outfit_7/outfit_7_","accessories/chestrig/Chestrig-icon"],["combatgloves","Guantes tácticos","accessories/combatgloves.vrm",1,[0.03,0.03],"","_textureCollections/outfit_3/outfit_3_","accessories/combatgloves/Combat Gloves-icon"],["fingergloves","Mitones","accessories/fingergloves.vrm",-1,[0.03,0.03],"","_textureCollections/outfit_10/outfit_10_","accessories/fingergloves/Fingergloves-icon"],["legbandages","Vendas","accessories/legbandages.vrm",-1,[0.03,0.03],"","_textureCollections/outfit_1/outfit_1_","accessories/legbandages/Legbandages-icon"],["ninjagloves","Guantes ninja","accessories/ninjagloves.vrm",1,[0.03,0.03],"","_textureCollections/outfit_8/outfit_8_","accessories/ninjagloves/Ninjagloves-icon"]]}}',
);
const QUIENES = [
    ['drophunter', 'Chica'],
    ['neurohacker', 'Chico'],
  ],
  // a qué malla del cuerpo le toca cada textura de piel, y cuáles no se recortan nunca
  CUERPOS = {
    drophunter: { van: ['body_geo', 'head_geobaked(copy)'], cara: ['head_geobaked(copy)', 'head_geobaked(copy)_1'] },
    neurohacker: { van: ['Body', 'Headbaked(copy)', 'Headbaked(copy)_1'], cara: ['Headbaked(copy)', 'Headbaked(copy)_1'] },
  },
  PELOS_C =
    '#161616 #341f0e #5a3114 #7c613d #a79657 #d7d1b9 #f2f0ea #313131 #8d8d93 #ffcb00 #ff8500 #ff4600 #b20004 #ff5559 #ffb4b6 #ff49e1 #af25ff #6f3ac0 #554aff #5193ff #1ffffe #66a9a9 #017136 #75ff75'.split(
      ' ',
    );
const catalogo = (q, t) => CATALOGO[q][t],
  ficha_ = (q, t, id) => catalogo(q, t).find(x => x[0] === id);
const RECETA0 = {
  drophunter: {
    q: 'drophunter',
    piel: 0,
    medias: 0,
    ojos: 19,
    pelo: 'ponytail',
    tinte: '#5a3114',
    r: { chest: ['shirt', 0], legs: ['cargopants', 1], feet: ['sneakers', 0] },
    acc: {},
  },
  neurohacker: {
    q: 'neurohacker',
    piel: 0,
    medias: 0,
    ojos: 9,
    pelo: 'short',
    tinte: '#341f0e',
    r: { chest: ['simpleshirt', 0], legs: ['cargopants', 1], feet: ['runningshoes', 0] },
    acc: {},
  },
};
const copiarR = r => JSON.parse(JSON.stringify(r));
// una receta guardada puede venir incompleta: se arregla
function sanarReceta(r) {
  if (!r || !RECETA0[r.q]) return copiarR(RECETA0.drophunter);
  const o = copiarR(RECETA0[r.q]),
    n = (v, m) => (Number.isInteger(v) && v >= 0 && v < m ? v : 0);
  o.piel = n(r.piel, 5);
  o.medias = n(r.medias, 4);
  o.ojos = n(r.ojos, catalogo(r.q, 'eyes')[0][6].length);
  o.pelo = r.pelo === '' || ficha_(r.q, 'head', r.pelo) ? r.pelo : o.pelo;
  if (/^#[0-9a-f]{6}$/i.test(r.tinte)) o.tinte = r.tinte;
  for (const t of ['chest', 'legs', 'feet', 'outer']) {
    const x = (r.r || {})[t];
    if (Array.isArray(x) && ficha_(r.q, t, x[0])) o.r[t] = [x[0], n(x[1], 7)];
    else if (t === 'feet' && r.r) delete o.r.feet;
  }
  for (const id in r.acc || {}) if (ficha_(r.q, 'accessories', id)) o.acc[id] = n(r.acc[id], 7);
  return o;
}
// lo que no se puede usar junto, según el proyecto: abrigo sobre buzo, pantalón largo con botas altas
const choca = (a, b) =>
  (a.t === 'outer' && ['hoodie', 'solo', 'accessory_top'].includes(b.tipo)) ||
  (a.tipo === 'pants' && ['boots', 'accessory_bottom'].includes(b.tipo));
function acomodarReceta(r, t, id) {
  const yo = { t, tipo: ficha_(r.q, t, id)[5] },
    mal = (t2, id2) => {
      const o = { t: t2, tipo: ficha_(r.q, t2, id2)[5] };
      return choca(yo, o) || choca(o, yo);
    },
    dicho = [],
    afuera = [];
  for (const k of ['outer', 'chest', 'legs', 'feet']) {
    if (k === t || !r.r[k] || !mal(k, r.r[k][0])) continue;
    const otro = k === 'outer' ? null : catalogo(r.q, k).find(x => !mal(k, x[0]));
    (otro ? dicho : afuera).push(ficha_(r.q, k, r.r[k][0])[1].toLowerCase());
    if (otro) r.r[k] = [otro[0], 0];
    else delete r.r[k];
  }
  for (const k in r.acc)
    if (!(t === 'accessories' && k === id) && mal('accessories', k)) {
      afuera.push(ficha_(r.q, 'accessories', k)[1].toLowerCase());
      delete r.acc[k];
    }
  const l = [...dicho, ...afuera];
  if (l.length)
    aviso(
      `${ficha_(r.q, t, id)[1]} no va con ${l.join(' ni con ')}: ${afuera.length ? 'eso quedó afuera' : 'le puse otra cosa'}`,
      4500,
    );
}
function recetaAlAzar(q) {
  const de = l => l[(Math.random() * l.length) | 0],
    v = () => (Math.random() * 7) | 0,
    r = copiarR(RECETA0[q]);
  r.piel = (Math.random() * 5) | 0;
  r.medias = Math.random() < 0.6 ? 0 : (Math.random() * 4) | 0;
  r.ojos = (Math.random() * catalogo(q, 'eyes')[0][6].length) | 0;
  r.pelo = de(catalogo(q, 'head'))[0];
  r.tinte = de(PELOS_C);
  const pon = t => {
    const x = de(catalogo(q, t));
    r.r[t] = [x[0], v()];
    return x;
  };
  pon('chest');
  const pie = pon('feet');
  do pon('legs');
  while (choca({ tipo: ficha_(q, 'legs', r.r.legs[0])[5] }, { tipo: pie[5] }));
  const ch = ficha_(q, 'chest', r.r.chest[0])[5];
  if (Math.random() < 0.3 && !ch) pon('outer');
  if (Math.random() < 0.4) {
    const a = de(catalogo(q, 'accessories')),
      o = { t: 'accessories', tipo: a[5] };
    if (!(r.r.outer && choca({ t: 'outer' }, o)) && !choca({ tipo: ficha_(q, 'legs', r.r.legs[0])[5] }, o)) r.acc[a[0]] = v();
  }
  return r;
}

// ---------- bajar y guardar piezas ----------
const dirDe = f => CASA + f.split('/').map(encodeURIComponent).join('/');
async function bajarM3(f) {
  let r;
  try {
    r = await fetch(dirDe(f));
  } catch (_) {
    throw enClaude()
      ? 'Acá adentro no se pueden bajar las piezas: abrí el juego desde su página'
      : 'No pude bajar esa pieza: revisá internet';
  }
  if (r.status === 429) throw 'GitHub pide esperar un rato para seguir bajando piezas';
  if (!r.ok) throw 'Esa pieza no está disponible';
  return r;
}
const deCaja = async k => {
  try {
    const d = await cajon('readonly', (l, x) => x.get(k));
    return d ? new Uint8Array(d) : null;
  } catch (_) {
    return null;
  }
};
const aCaja = (k, d) => cajon('readwrite', (l, x) => void x.put(d.slice().buffer, k)).catch(() => {});
let abiertas = new Map(); // piezas ya listas para combinar, mientras el creador está abierto
const unaVez = (k, fn) => {
  if (!abiertas.has(k)) {
    const p = fn();
    abiertas.set(k, p);
    p.catch(() => abiertas.delete(k));
  }
  return abiertas.get(k);
};
const piezaDe = (f, nor) =>
  unaVez(f, async () => {
    const k = 'pieza1:' + f;
    let d = await deCaja(k);
    if (!d) {
      d = (await cocinar(await (await bajarM3(f)).arrayBuffer(), f, { pieza: true, nor })).datos;
      aCaja(k, d);
    }
    return abrirCocido(d);
  });
const texturaDe = f =>
  unaVez(f, async () => {
    const k = 'textura1:' + f;
    let d = await deCaja(k);
    if (!d) {
      d = await achicar(await (await bajarM3(f)).blob(), 512);
      aCaja(k, d);
    }
    return new Blob([d]);
  });
// todo lo que lleva la receta, listo para combinar
async function reunir(r, contar) {
  const q = r.q,
    D = q + '/',
    b = catalogo(q, 'body')[0],
    e = catalogo(q, 'eyes')[0];
  let hechas = 0,
    total = 2;
  const una = p => p.then(x => (contar && contar(++hechas, total), x));
  const lista = [];
  const pon = (x, tex, tinte, mas = {}) => lista.push(Object.assign({ x, tex, tinte }, mas));
  if (r.pelo) pon(ficha_(q, 'head', r.pelo), null, r.tinte);
  for (const t of ['chest', 'legs', 'feet', 'outer'])
    if (r.r[t]) {
      const x = ficha_(q, t, r.r[t][0]);
      pon(x, [x[6] + r.r[t][1] + '.png']);
    }
  for (const id in r.acc) {
    const x = ficha_(q, 'accessories', id);
    pon(x, [x[6] + r.acc[id] + '.png']);
  }
  const piel = b[6][r.piel * 4 + r.medias];
  total = 1 + 1 + lista.length * 2 + piel.length;
  // el cuerpo va primero: de él sale la escala de todo lo demás
  const cuerpo = await una(piezaDe(D + b[2], null)),
    nor = cuerpo.c.nor,
    T = f => una(texturaDe(D + f)).then(blob => ({ blob, clave: D + f }));
  const pieza = async (x, tex, tinte, mas) => {
    const [a, tx] = await Promise.all([una(piezaDe(D + x[2], nor)), tex ? Promise.all(tex.map(T)) : null]);
    return Object.assign({ a, tx, tinte, capa: x[3], din: x[4][0], dout: x[4][1], ruta: x[2] }, mas);
  };
  const c = CUERPOS[q];
  return Promise.all([
    Promise.all(piel.map(T)).then(tx => ({
      a: cuerpo,
      tx,
      van: c.van,
      cara: new Set(c.cara),
      capa: b[3],
      din: b[4][0],
      dout: b[4][1],
      ruta: b[2],
    })),
    pieza(e, e[6][r.ojos]),
    ...lista.map(x => pieza(x.x, x.tex, x.tinte)),
  ]);
}

// ---------- sacar lo que queda tapado por otra prenda: si no, el cuerpo asoma a través de la ropa ----------
// Desde cada punta de cada triángulo se mira hacia afuera: si las tres están detrás de una misma prenda de una capa de más arriba, no se dibuja
function recortar(ps) {
  const mallas = [];
  ps.forEach((p, ip) => {
    const { c, verts, ind } = p.a,
      s16 = new Int16Array(verts.buffer, verts.byteOffset, (c.nv * VERT) / 2),
      P = new Float32Array(c.nv * 3),
      e = c.ep / 32767;
    for (let i = 0; i < c.nv; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = s16[(i * VERT) / 2 + k] * e;
    // adentro del calzado, el pie se saca aunque quede lejos de la suela: los dedos asomaban al caminar
    const pies = new Uint8Array(c.nv),
      son = new Set(c.huesos.flatMap((h, i) => (/Foot$|Toes$/.test(NOMBRES[h[1]] || '') ? [i] : [])));
    if (p.cara) for (let i = 0; i < c.nv; i++) pies[i] = +son.has(verts[i * VERT + 16]);
    c.mats.forEach((m, im) => {
      const [a, n] = c.lods[0][im];
      mallas.push({
        ip,
        im,
        P,
        pies,
        e: c.nor.e,
        L: ind.subarray(a, a + n),
        capa: p.cara && p.cara.has(m.m) ? -1 : p.capa,
        din: p.din * c.nor.e,
        dout: p.dout * c.nor.e,
      });
    });
  });
  const Z = 0.05,
    llave = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512,
    G = new Map(), // cubito → triángulos que lo tocan
    T = []; // de a 13: tres puntas, normal y de qué malla es
  const meter = (m, id) => {
    for (let i = 0; i < m.L.length; i += 3) {
      const v = [];
      for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) v.push(m.P[m.L[i + k] * 3 + j]);
      const ax = v[3] - v[0],
        ay = v[4] - v[1],
        az = v[5] - v[2],
        bx = v[6] - v[0],
        by = v[7] - v[1],
        bz = v[8] - v[2],
        t = T.length / 13;
      T.push(...v, ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx, id);
      const r = [0, 1, 2].map(j => [
        Math.floor(Math.min(v[j], v[3 + j], v[6 + j]) / Z),
        Math.floor(Math.max(v[j], v[3 + j], v[6 + j]) / Z),
      ]);
      for (let x = r[0][0]; x <= r[0][1]; x++)
        for (let y = r[1][0]; y <= r[1][1]; y++)
          for (let z = r[2][0]; z <= r[2][1]; z++) {
            const k = llave(x, y, z),
              g = G.get(k);
            if (g) g.push(t);
            else G.set(k, [t]);
          }
    }
  };
  let marca = [],
    vuelta = 0;
  // qué mallas cruza un rayo corto: [distancia, malla, de frente o de atrás]
  const rayo = (ox, oy, oz, dx, dy, dz, largo) => {
    vuelta++;
    const h = [],
      f = (o, d) => [Math.floor(Math.min(o, o + d * largo) / Z), Math.floor(Math.max(o, o + d * largo) / Z)],
      [x0, x1] = f(ox, dx),
      [y0, y1] = f(oy, dy),
      [z0, z1] = f(oz, dz);
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          const g = G.get(llave(x, y, z));
          if (!g) continue;
          for (const t of g) {
            if (marca[t] === vuelta) continue;
            marca[t] = vuelta;
            const o = t * 13,
              nx = T[o + 9],
              ny = T[o + 10],
              nz = T[o + 11],
              det = -(dx * nx + dy * ny + dz * nz);
            if (Math.abs(det) < 1e-14) continue;
            const ex = T[o + 3] - T[o],
              ey = T[o + 4] - T[o + 1],
              ez = T[o + 5] - T[o + 2],
              gx = T[o + 6] - T[o],
              gy = T[o + 7] - T[o + 1],
              gz = T[o + 8] - T[o + 2],
              wx = ox - T[o],
              wy = oy - T[o + 1],
              wz = oz - T[o + 2],
              w = (wx * nx + wy * ny + wz * nz) / det;
            if (w < 0 || w > largo) continue;
            const qx = wy * dz - wz * dy,
              qy = wz * dx - wx * dz,
              qz = wx * dy - wy * dx,
              a = (gx * qx + gy * qy + gz * qz) / det,
              b = -(ex * qx + ey * qy + ez * qz) / det;
            if (a < -1e-5 || b < -1e-5 || a + b > 1.00001) continue;
            h.push([w, T[o + 12], det > 0]);
          }
        }
    return h.sort((a, b) => a[0] - b[0]);
  };
  const capas = [...new Set(mallas.map(m => m.capa).filter(c => c >= 0))].sort((a, b) => b - a),
    sale = mallas.map(m => m.L);
  for (const capa of capas) {
    const estas = mallas.map((m, i) => [m, i]).filter(([m]) => m.capa === capa);
    if (T.length)
      for (const [m, im] of estas) {
        const o = [];
        for (let i = 0; i < m.L.length; i += 3) {
          const q = [m.L[i] * 3, m.L[i + 1] * 3, m.L[i + 2] * 3],
            P = m.P,
            ax = P[q[1]] - P[q[0]],
            ay = P[q[1] + 1] - P[q[0] + 1],
            az = P[q[1] + 2] - P[q[0] + 2],
            bx = P[q[2]] - P[q[0]],
            by = P[q[2] + 1] - P[q[0] + 1],
            bz = P[q[2] + 2] - P[q[0] + 2];
          let nx = ay * bz - az * by,
            ny = az * bx - ax * bz,
            nz = ax * by - ay * bx;
          const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          nx /= l;
          ny /= l;
          nz /= l;
          const pie = m.pies[m.L[i]] && m.pies[m.L[i + 1]] && m.pies[m.L[i + 2]],
            din = pie ? 0.045 * m.e : m.din,
            dout = pie ? 0.02 * m.e : m.dout;
          let tapa = null,
            seVe = false;
          for (let k = 0; k < 3 && !seVe; k++) {
            const h = rayo(P[q[k]] + nx * din, P[q[k] + 1] + ny * din, P[q[k] + 2] + nz * din, -nx, -ny, -nz, din + dout),
              vivos = h.map(x => (x[2] ? x[1] : -1));
            // si el rayo entra y vuelve a salir de la misma prenda, esa no tapa
            h.forEach((x, n) => {
              if (x[2]) return;
              const a = vivos.indexOf(x[1]);
              if (a >= 0 && a < n) vivos[a] = -1;
            });
            if (!vivos.some(v => v >= 0)) seVe = true;
            else {
              const s = new Set(h.map(x => x[1] * 2 + x[2]));
              tapa = tapa ? new Set([...tapa].filter(v => s.has(v))) : s;
              if (!tapa.size) seVe = true;
            }
          }
          if (seVe) o.push(m.L[i], m.L[i + 1], m.L[i + 2]);
        }
        sale[im] = o;
      }
    for (const [m, i] of estas) meter(m, i);
  }
  return mallas.map((m, i) => ({ ip: m.ip, im: m.im, L: sale[i] }));
}

// ---------- juntar todas las piezas en un solo personaje ----------
async function combinar(ps, nombre, rapido) {
  const partes = recortar(ps).filter(p => p.L.length),
    B = ps[0].a.c;
  await respiro();
  // los huesos de cada pieza, a los del cuerpo: todas usan el mismo esqueleto
  const clave = (c, i) => (c.huesos[i][1] >= 0 ? 'h' + c.huesos[i][1] : 'n' + c.nombres[i]),
    deB = new Map(B.huesos.map((_, i) => [clave(B, i), i])),
    pasa = ps.map(({ a: { c } }) => {
      const o = [];
      c.huesos.forEach((h, i) => o.push(deB.get(clave(c, i)) ?? (h[0] >= 0 ? o[h[0]] : 0)));
      return o;
    });
  // vértices usados
  const quien = [],
    de = ps.map(p => new Int32Array(p.a.c.nv).fill(-1)),
    GR = partes.map(({ ip, L }) => {
      const o = new Array(L.length);
      for (let i = 0; i < L.length; i++) {
        if (de[ip][L[i]] < 0) de[ip][L[i]] = quien.push([ip, L[i]]) - 1;
        o[i] = de[ip][L[i]];
      }
      return o;
    }),
    n = quien.length,
    ep = Math.max(...ps.map(p => p.a.c.ep)),
    eg = Math.max(...ps.map(p => p.a.c.eg)),
    vb = new ArrayBuffer(n * VERT),
    s16 = new Int16Array(vb),
    s8 = new Int8Array(vb),
    u8 = new Uint8Array(vb),
    usa = new Uint8Array(B.huesos.length);
  const V = ps.map(({ a: { verts: v, c } }) => ({
    a: new Int16Array(v.buffer, v.byteOffset, (c.nv * VERT) / 2),
    b: new Int8Array(v.buffer, v.byteOffset, c.nv * VERT),
    u: v,
    kp: c.ep / ep,
    kg: c.eg / eg,
  }));
  quien.forEach(([ip, i], o) => {
    const v = V[ip],
      a = i * VERT,
      b = o * VERT;
    u8.set(v.u.subarray(a, a + VERT), b);
    for (let k = 0; k < 3; k++) {
      s16[b / 2 + k] = Math.round(v.a[a / 2 + k] * v.kp);
      s8[b + 24 + k] = Math.round(v.b[a + 24 + k] * v.kg);
      s8[b + 28 + k] = Math.round(v.b[a + 28 + k] * v.kg);
    }
    for (let k = 0; k < 4; k++) {
      const h = pasa[ip][u8[b + 16 + k]];
      u8[b + 16 + k] = h;
      if (u8[b + 20 + k]) usa[h] = 1;
    }
  });
  // huesos que no mueven nada (los resortes de los peinados que no están) se van
  for (let i = B.huesos.length - 1; i > 0; i--) {
    if (B.huesos[i][1] >= 0) usa[i] = 1;
    if (usa[i]) usa[B.huesos[i][0]] = 1;
  }
  usa[0] = 1;
  const va = [];
  let cuantos = 0;
  B.huesos.forEach((_, i) => va.push(usa[i] ? cuantos++ : -1));
  for (let o = 0; o < n; o++) for (let k = 16; k < 20; k++) u8[o * VERT + k] = Math.max(0, va[u8[o * VERT + k]]);
  // materiales y texturas
  const TX = [],
    claves = [],
    anota = (k, blob) => {
      let i = claves.indexOf(k);
      if (i < 0) {
        i = claves.push(k) - 1;
        TX.push(blob);
      }
      return i;
    },
    mats = partes.map(({ ip, im }) => {
      const p = ps[ip],
        { m, ...q } = p.a.c.mats[im],
        propia = t => (t < 0 ? -1 : anota(p.ruta + '#' + t, p.a.tex[t]));
      let t = null;
      if (p.tx) t = p.van ? p.tx[p.van.indexOf(m)] : p.tx[im] || p.tx[0];
      q.t = t ? anota(t.clave, t.blob) : propia(q.t);
      q.et = q.e[0] + q.e[1] + q.e[2] > 0 ? propia(q.et) : -1;
      if (p.tinte) q.b = [...[1, 3, 5].map(i => parseInt(p.tinte.slice(i, i + 2), 16) / 255), 1];
      return q;
    });
  const P = f => {
    const o = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[i * 3 + k] = f(i * VERT, k);
    return o;
  };
  const IX = [],
    lods = [],
    pos = rapido ? null : P((b, k) => (s16[b / 2 + k] * ep) / 32767),
    nor = rapido ? null : P((b, k) => s8[b + 8 + k] / 127),
    uv = rapido ? null : Float32Array.from({ length: n * 2 }, (_, i) => (s16[((i >> 1) * VERT) / 2 + 6 + (i & 1)] * UVE) / 32767);
  for (const z of LODS) {
    if (rapido && lods.length) {
      lods.push(lods[0]);
      continue;
    }
    if (!rapido) await respiro();
    lods.push(
      GR.map(L => {
        const l = z ? juntarCerca(L, z, n, pos, nor, uv) : L,
          r = [IX.length, l.length];
        for (let i = 0; i < l.length; i++) IX.push(l[i]);
        return r;
      }),
    );
  }
  // la suela: la más baja de todas, así el zapato pisa y no se hunde
  const planta = [0, 1].map(l => {
    const o = B.planta[l].slice();
    for (const p of ps)
      for (const k of [0, 3])
        if (p.a.c.planta[l][k + 1] < o[k + 1]) for (let i = 0; i < 3; i++) o[k + i] = p.a.c.planta[l][k + i];
    return o;
  });
  const tex = await Promise.all(TX.map(async b => new Uint8Array(await b.arrayBuffer()))),
    cab = {
      v: 1,
      n: nombre || 'Personaje',
      autor: 'piezas de CharacterStudio (M3)',
      nv: n,
      ni: IX.length,
      ti: n > 65535 ? 4 : 2,
      ep,
      eg,
      huesos: B.huesos.filter((_, i) => usa[i]).map(h => [h[0] < 0 ? -1 : va[h[0]], ...h.slice(1)]),
      planta,
      resortes: B.resortes.filter(r => va[r[0]] >= 0).map(r => [va[r[0]], ...r.slice(1)]),
      choques: B.choques.map(c => Object.assign({}, c, { b: Math.max(0, va[c.b]) })),
      mats,
      lods,
      tex: tex.map(t => t.length),
      gestos: [1, 1],
      caras: IX.length / 3,
    };
  return { cab, datos: envolverCocido(cab, u8, cab.ti === 4 ? new Uint32Array(IX) : new Uint16Array(IX), tex), claves };
}
