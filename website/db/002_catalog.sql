-- Starting catalogue: names and structure only. No prices, because none were supplied. Enter them in the admin panel.
insert into vehicles (slug, name, examples, seats, bags, sort) values
 ('sedan','Sedan','Swift Dzire, Etios',4,2,1),
 ('ertiga','Ertiga','Maruti Ertiga',6,3,2),
 ('innova','Innova','Toyota Innova',6,4,3),
 ('crysta','Innova Crysta','Toyota Innova Crysta',6,4,4),
 ('tempo-9','Tempo Traveller 9 seater','Force Traveller',9,8,5),
 ('tempo-12','Tempo Traveller 12 seater','Force Traveller',12,10,6),
 ('tempo-17','Tempo Traveller 17 seater','Force Traveller',17,14,7),
 ('urbania','Urbania','Force Urbania',12,10,8),
 ('luxury-car','Luxury vehicle','Model confirmed when you book',4,3,9);
insert into activities (slug, name, details, bucket, unit, child_free_below, sort) values
 ('shikara','Shikara ride on Dal Lake','','sightseeing','booking',0,1),
 ('gondola-1','Gulmarg Gondola, Phase 1','Tickets depend on availability and weather','sightseeing','person',0,2),
 ('gondola-2','Gulmarg Gondola, Phase 2','Tickets depend on availability and weather','sightseeing','person',0,3),
 ('pahalgam-union-cab','Pahalgam local cab','Aru, Betaab and Chandanwari','sightseeing','vehicle',0,4),
 ('sonmarg-union-cab','Sonmarg local cab','Towards Thajiwas glacier','sightseeing','vehicle',0,5),
 ('adventure','Adventure activities','Rafting, skiing or trekking by season','sightseeing','person',0,6),
 ('honeymoon-decor','Honeymoon room decoration','','extra','booking',0,7),
 ('candle-dinner','Candlelight dinner','','extra','booking',0,8);
insert into routes (from_place, to_place) values
 ('srinagar-airport','srinagar'),('srinagar-station','srinagar'),('srinagar','gulmarg'),('srinagar','pahalgam'),('srinagar','sonmarg'),
 ('srinagar','doodhpathri'),('srinagar','yousmarg'),('jammu','srinagar'),('katra','srinagar'),('gulmarg','pahalgam'),
 ('srinagar-airport','gulmarg'),('srinagar-airport','pahalgam'),('srinagar','gurez'),('srinagar','lolab'),('srinagar','keran'),('srinagar','bangus');
insert into packages (slug,title,summary,categories,nights,start_from,hotel_category,stay_mix,meal_plan,vehicle,destinations,seasons,min_guests,max_guests,art,sort) values
 ('kashmir-family-holiday','Kashmir family holiday','Dal Lake, Gulmarg, Pahalgam and Sonmarg at a pace that suits children and grandparents.','{family,from-srinagar,summer}',5,'srinagar-airport','3-premium','hotel_houseboat','MAP','innova','{gulmarg,pahalgam,sonmarg}','{spring,summer,autumn}',2,12,'pahalgam',1),
 ('kashmir-honeymoon','Kashmir honeymoon','A first night on a houseboat, then Gulmarg and a night by the river in Pahalgam.','{honeymoon,couple,from-srinagar}',5,'srinagar-airport','4-star','hotel_houseboat','MAP','sedan','{gulmarg,pahalgam}','{spring,summer,autumn,winter}',2,2,'dal',2),
 ('kashmir-couple-escape','Couple escape','Three nights for two: a houseboat, the gardens and a day in Gulmarg.','{couple,honeymoon,from-srinagar}',3,'srinagar-airport','3-premium','hotel_houseboat','MAP','sedan','{gulmarg,srinagar}','{spring,summer,autumn,winter}',2,2,'gulmarg',3),
 ('kashmir-group-tour','Kashmir group tour','For groups of friends or relatives, by Tempo Traveller with shared rooms.','{group,from-srinagar}',5,'srinagar-airport','3-deluxe','hotel','MAP','tempo-12','{gulmarg,pahalgam,sonmarg}','{spring,summer,autumn}',8,40,'sonmarg',4),
 ('stranger-trip-kashmir','Stranger trip to Kashmir','Travel solo and share the road. We confirm the group once enough people pick the same dates.','{stranger-trips,budget,from-srinagar}',5,'srinagar-airport','3-budget','hotel_houseboat','MAP','tempo-12','{gulmarg,pahalgam,sonmarg}','{spring,summer,autumn}',1,12,'pahalgam',5),
 ('kashmir-on-a-budget','Kashmir on a budget','The three places everyone comes for, with simple stays.','{budget,family,from-srinagar}',4,'srinagar-airport','3-budget','hotel','MAP','sedan','{gulmarg,pahalgam}','{spring,summer,autumn,winter}',2,8,'gulmarg',6),
 ('luxury-kashmir','Luxury Kashmir','Five-star stays, a resort night in the hills and a private vehicle.','{luxury,honeymoon,from-srinagar}',6,'srinagar-airport','5-star','hotel_resort_houseboat','MAP','crysta','{gulmarg,pahalgam}','{spring,summer,autumn,winter}',2,10,'dal',7),
 ('kashmir-corporate-offsite','Corporate offsite','Rooms, transport and meals on one bill, with time for your meeting.','{corporate,group}',3,'srinagar-airport','4-star','hotel','AP','tempo-17','{gulmarg}','{spring,summer,autumn}',10,60,'sonmarg',8),
 ('gurez-valley-trip','Gurez Valley trip','Over Razdan Pass to log villages on the Kishanganga.','{offbeat,summer}',5,'srinagar-airport','3-budget','hotel','MAP','innova','{gurez}','{summer,autumn}',2,12,'sonmarg',9),
 ('north-kashmir-offbeat','Lolab and Keran','North Kashmir: orchards and springs in Lolab, then the river at Keran.','{offbeat,summer}',6,'srinagar-airport','3-budget','hotel','MAP','innova','{lolab,keran}','{summer,autumn}',2,12,'pahalgam',10),
 ('meadows-of-kashmir','Meadows of Kashmir','Day trips to Doodhpathri, Yousmarg and Aharbal from one base in Srinagar.','{offbeat,summer,family}',5,'srinagar-airport','3-deluxe','hotel_houseboat','CP','ertiga','{doodhpathri,yousmarg,aharbal}','{spring,summer,autumn}',2,10,'gulmarg',11),
 ('kashmir-winter-snow','Kashmir in the snow','Snow days in Gulmarg and Sonmarg, with a warm houseboat to start.','{winter,family,couple}',4,'srinagar-airport','3-premium','hotel_houseboat','MAP','innova','{gulmarg,sonmarg}','{winter}',2,12,'gulmarg',12),
 ('delhi-to-kashmir','Kashmir from Delhi','Fly in from Delhi. We take over at Srinagar airport and bring you back to it.','{from-delhi,family,couple}',5,'delhi','3-deluxe','hotel_houseboat','MAP','sedan','{gulmarg,pahalgam,sonmarg}','{spring,summer,autumn,winter}',2,12,'dal',13),
 ('jammu-to-kashmir','Kashmir from Jammu','By road from Jammu and back, with four full days in the valley.','{from-jammu,family}',5,'jammu','3-deluxe','hotel_houseboat','MAP','innova','{gulmarg,pahalgam,sonmarg}','{spring,summer,autumn}',2,12,'sonmarg',14),
 ('katra-to-kashmir','Kashmir from Katra','After Vaishno Devi, straight on to Srinagar, Gulmarg and Pahalgam.','{from-katra,family}',4,'katra','3-deluxe','hotel_houseboat','MAP','innova','{gulmarg,pahalgam}','{spring,summer,autumn}',2,12,'pahalgam',15);
