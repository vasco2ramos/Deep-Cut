-- A handful of questions for an empty database, so the tests and a local game have something
-- to work with. Not the real content: that lives only in the production database.
insert into public.countries (code, name_en, name_pt, name_it, fam_en, fam_pt, fam_it, alts, region, subregion, landlocked, borders, langs) values
('PRT', 'Portugal', 'Portugal', 'Portogallo', 5, 5, 5, '{}', 'Europe', 'Southern Europe', false, '{ESP}', '{por}'),
('ESP', 'Spain', 'Espanha', 'Spagna', 5, 5, 5, '{}', 'Europe', 'Southern Europe', false, '{PRT,FRA}', '{spa}'),
('FRA', 'France', 'França', 'Francia', 5, 5, 5, '{}', 'Europe', 'Western Europe', false, '{ESP,DEU,ITA}', '{fra}'),
('DEU', 'Germany', 'Alemanha', 'Germania', 5, 5, 5, '{Alemania}', 'Europe', 'Western Europe', false, '{FRA}', '{deu}'),
('ITA', 'Italy', 'Itália', 'Italia', 5, 5, 5, '{}', 'Europe', 'Southern Europe', false, '{FRA}', '{ita}'),
('GBR', 'United Kingdom', 'Reino Unido', 'Regno Unito', 5, 5, 5, '{UK}', 'Europe', 'Northern Europe', false, '{}', '{eng}'),
('BRA', 'Brazil', 'Brasil', 'Brasile', 5, 5, 5, '{}', 'Americas', 'South America', false, '{}', '{por}'),
('AUS', 'Australia', 'Austrália', 'Australia', 5, 5, 5, '{}', 'Oceania', 'Australia and New Zealand', false, '{}', '{eng}'),
('NZL', 'New Zealand', 'Nova Zelândia', 'Nuova Zelanda', 5, 5, 5, '{}', 'Oceania', 'Australia and New Zealand', false, '{}', '{eng}'),
('FJI', 'Fiji', 'Fiji', 'Figi', 3, 3, 3, '{}', 'Oceania', 'Melanesia', false, '{}', '{eng}'),
('WSM', 'Samoa', 'Samoa', 'Samoa', 3, 3, 3, '{}', 'Oceania', 'Polynesia', false, '{}', '{eng}'),
('TON', 'Tonga', 'Tonga', 'Tonga', 2, 2, 2, '{}', 'Oceania', 'Polynesia', false, '{}', '{eng}');

insert into public.list_categories (list, category) values ('cheeses', 'food'), ('fruits', 'food'), ('animals', 'nature'), ('gods', 'myth');

insert into public.prompt_defs (slug, kind, param, text_en, text_pt, text_it) values
('country-any', 'all', null, 'Name a country', 'Diz um país', 'Indica un paese'),
('country-europe', 'region', 'Europe', 'Name a country in Europe', 'Diz um país da Europa', 'Indica un paese europeo'),
('country-oceania', 'region', 'Oceania', 'Name a country in Oceania', 'Diz um país da Oceânia', 'Indica un paese dell''Oceania'),
('cheese', 'list', 'cheeses', 'Name a cheese', 'Diz um queijo', 'Indica un formaggio'),
('fruit-any', 'list', 'fruits', 'Name a fruit', 'Diz uma fruta', 'Indica un frutto'),
('animal-farm', 'list', 'animals:farm', 'Name a farm animal', 'Diz um animal da quinta', 'Indica un animale della fattoria'),
('animal-sea', 'list', 'animals:sea', 'Name a sea animal', 'Diz um animal marinho', 'Indica un animale marino'),
('god-greek', 'list', 'gods', 'Name a Greek god or goddess', 'Diz um deus ou deusa grega', 'Indica un dio o una dea greca');

insert into public.list_items (list, key, name_en, name_pt, name_it, fam_en, fam_pt, fam_it, alts, tags) values
('cheeses', 'cheddar', 'Cheddar', 'Cheddar', 'Cheddar', 0, 0, 0, '{}', '{}'), ('cheeses', 'brie', 'Brie', 'Brie', 'Brie', 0, 0, 0, '{}', '{}'),
('cheeses', 'feta', 'Feta', 'Feta', 'Feta', 0, 0, 0, '{}', '{}'), ('cheeses', 'gouda', 'Gouda', 'Gouda', 'Gouda', 0, 0, 0, '{}', '{}'),
('cheeses', 'mozzarella', 'Mozzarella', 'Mozarela', 'Mozzarella', 0, 0, 0, '{}', '{}'), ('cheeses', 'halloumi', 'Halloumi', 'Halloumi', 'Halloumi', 0, 0, 0, '{}', '{}'),
('fruits', 'apple', 'Apple', 'Maçã', 'Mela', 0, 0, 0, '{}', '{}'), ('fruits', 'banana', 'Banana', 'Banana', 'Banana', 0, 0, 0, '{}', '{}'),
('fruits', 'orange', 'Orange', 'Laranja', 'Arancia', 0, 0, 0, '{}', '{}'), ('fruits', 'lemon', 'Lemon', 'Limão', 'Limone', 0, 0, 0, '{}', '{}'),
('fruits', 'durian', 'Durian', 'Durião', 'Durian', 0, 0, 0, '{}', '{}'),
('animals', 'cow', 'Cow', 'Vaca', 'Mucca', 0, 0, 0, '{}', '{farm}'), ('animals', 'pig', 'Pig', 'Porco', 'Maiale', 0, 0, 0, '{}', '{farm}'),
('animals', 'sheep', 'Sheep', 'Ovelha', 'Pecora', 0, 0, 0, '{}', '{farm}'), ('animals', 'donkey', 'Donkey', 'Burro', 'Asino', 0, 0, 0, '{}', '{farm}'),
('animals', 'goose', 'Goose', 'Ganso', 'Oca', 0, 0, 0, '{}', '{farm}'), ('animals', 'quail', 'Quail', 'Codorniz', 'Quaglia', 0, 0, 0, '{}', '{farm}'),
('animals', 'whale', 'Whale', 'Baleia', 'Balena', 0, 0, 0, '{}', '{sea}'), ('animals', 'shark', 'Shark', 'Tubarão', 'Squalo', 0, 0, 0, '{}', '{sea}'),
('animals', 'dolphin', 'Dolphin', 'Golfinho', 'Delfino', 0, 0, 0, '{}', '{sea}'), ('animals', 'octopus', 'Octopus', 'Polvo', 'Polpo', 0, 0, 0, '{}', '{sea}'),
('animals', 'narwhal', 'Narwhal', 'Narval', 'Narvalo', 0, 0, 0, '{}', '{sea}'),
('gods', 'zeus', 'Zeus', 'Zeus', 'Zeus', 0, 0, 0, '{}', '{}'), ('gods', 'athena', 'Athena', 'Atena', 'Atena', 0, 0, 0, '{}', '{}'),
('gods', 'apollo', 'Apollo', 'Apolo', 'Apollo', 0, 0, 0, '{}', '{}'), ('gods', 'poseidon', 'Poseidon', 'Posídon', 'Poseidone', 0, 0, 0, '{}', '{}'),
('gods', 'nike', 'Nike', 'Nike', 'Nike', 0, 0, 0, '{}', '{}');

insert into public.answer_recall (slug, key, en, pt, it) values
('animal-farm', 'cow', 70, 70, 70), ('animal-farm', 'pig', 60, 60, 60), ('animal-farm', 'sheep', 50, 50, 50),
('animal-farm', 'donkey', 20, 20, 20), ('animal-farm', 'goose', 8, 8, 8), ('animal-farm', 'quail', 1, 1, 1);

select public.dc_build_country_prompts();
select public.dc_build_list_prompts();
