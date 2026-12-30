-- "Starting from" prices, confirmed by the owner. They are the ones on the previous public website,
-- so each package is lined up with the trip that price was advertised for.
alter table packages add column from_price int check (from_price > 0), add column from_note text not null default '';
update packages set stay_mix = 'hotel_houseboat', from_price = 9999, from_note = 'triple or quad sharing' where slug = 'kashmir-on-a-budget';
update packages set from_price = 18500 where slug = 'kashmir-honeymoon';
update packages set from_price = 11500, destinations = '{gulmarg,pahalgam}', art = 'dal' where slug = 'kashmir-group-tour';
update packages set from_price = 16999, nights = 6, hotel_category = '4-star', destinations = '{gulmarg,pahalgam,sonmarg,doodhpathri}',
  summary = 'Dal Lake, Gulmarg, Pahalgam, Sonmarg and Doodhpathri at a pace that suits children and grandparents.' where slug = 'kashmir-family-holiday';
insert into packages (slug,title,summary,categories,nights,start_from,hotel_category,stay_mix,meal_plan,vehicle,destinations,seasons,min_guests,max_guests,art,sort,from_price) values
 ('classic-kashmir','Classic Kashmir','Srinagar, Gulmarg, Pahalgam and Sonmarg, with a night on a houseboat.','{family,couple,from-srinagar}',5,'srinagar-airport','3-deluxe','hotel_houseboat','MAP','sedan','{gulmarg,pahalgam,sonmarg}','{spring,summer,autumn,winter}',2,12,'sonmarg',3,13499),
 ('offbeat-kashmir','Offbeat Kashmir','Meadow days in Doodhpathri and Yousmarg, then over Razdan Pass to Gurez Valley.','{offbeat,summer}',6,'srinagar-airport','4-star','hotel','AP','innova','{gurez,doodhpathri,yousmarg}','{summer,autumn}',2,12,'sonmarg',8,18999)
on conflict (slug) do nothing;
