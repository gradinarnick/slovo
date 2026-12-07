# MyBible book numbers, STEP/OSIS-like code, Russian short, Russian long, English name (scrollmapper)
BOOKS = [
 (10,'Gen','Быт','Бытие','Genesis'),(20,'Exo','Исх','Исход','Exodus'),(30,'Lev','Лев','Левит','Leviticus'),
 (40,'Num','Чис','Числа','Numbers'),(50,'Deu','Втор','Второзаконие','Deuteronomy'),(60,'Jos','Нав','Иисус Навин','Joshua'),
 (70,'Jdg','Суд','Судьи','Judges'),(80,'Rut','Руф','Руфь','Ruth'),(90,'1Sa','1Цар','1 Царств','I Samuel'),
 (100,'2Sa','2Цар','2 Царств','II Samuel'),(110,'1Ki','3Цар','3 Царств','I Kings'),(120,'2Ki','4Цар','4 Царств','II Kings'),
 (130,'1Ch','1Пар','1 Паралипоменон','I Chronicles'),(140,'2Ch','2Пар','2 Паралипоменон','II Chronicles'),
 (790,'Man','Мол','Молитва Манассии','Prayer of Manasses'),
 (150,'Ezr','Езд','Ездра','Ezra'),(160,'Neh','Неем','Неемия','Nehemiah'),(165,'1Es','2Езд','2 Ездры','I Esdras'),
 (170,'Tob','Тов','Товит','Tobit'),(180,'Jdt','Иудф','Иудифь','Judith'),
 (190,'Est','Есф','Есфирь','Esther'),(220,'Job','Иов','Иов','Job'),(230,'Psa','Пс','Псалтирь','Psalms'),
 (240,'Pro','Прит','Притчи','Proverbs'),(250,'Ecc','Еккл','Екклесиаст','Ecclesiastes'),(260,'Sng','Песн','Песнь Песней','Song of Solomon'),
 (270,'Wis','Прем','Премудрость Соломона','Wisdom'),(280,'Sir','Сир','Сирах','Sirach'),
 (290,'Isa','Ис','Исаия','Isaiah'),(300,'Jer','Иер','Иеремия','Jeremiah'),(310,'Lam','Плач','Плач Иеремии','Lamentations'),
 (315,'LJe','Посл','Послание Иеремии','Epistle of Jeremiah'),(320,'Bar','Вар','Варух','Baruch'),
 (330,'Ezk','Иез','Иезекииль','Ezekiel'),(340,'Dan','Дан','Даниил','Daniel'),(350,'Hos','Ос','Осия','Hosea'),
 (360,'Jol','Иоил','Иоиль','Joel'),(370,'Amo','Ам','Амос','Amos'),(380,'Oba','Авд','Авдий','Obadiah'),
 (390,'Jon','Иона','Иона','Jonah'),(400,'Mic','Мих','Михей','Micah'),(410,'Nam','Наум','Наум','Nahum'),
 (420,'Hab','Авв','Аввакум','Habakkuk'),(430,'Zep','Соф','Софония','Zephaniah'),(440,'Hag','Агг','Аггей','Haggai'),
 (450,'Zec','Зах','Захария','Zechariah'),(460,'Mal','Мал','Малахия','Malachi'),
 (462,'1Ma','1Мак','1 Маккавейская','I Maccabees'),(464,'2Ma','2Мак','2 Маккавейская','II Maccabees'),
 (466,'3Ma','3Мак','3 Маккавейская','III Maccabees'),(468,'2Es','3Езд','3 Ездры','II Esdras'),
 (470,'Mat','Мф','От Матфея','Matthew'),(480,'Mrk','Мк','От Марка','Mark'),(490,'Luk','Лк','От Луки','Luke'),
 (500,'Jhn','Ин','От Иоанна','John'),(510,'Act','Деян','Деяния','Acts'),
 (660,'Jas','Иак','Иакова','James'),(670,'1Pe','1Пет','1 Петра','I Peter'),(680,'2Pe','2Пет','2 Петра','II Peter'),
 (690,'1Jn','1Ин','1 Иоанна','I John'),(700,'2Jn','2Ин','2 Иоанна','II John'),(710,'3Jn','3Ин','3 Иоанна','III John'),
 (720,'Jud','Иуд','Иуды','Jude'),
 (520,'Rom','Рим','Римлянам','Romans'),(530,'1Co','1Кор','1 Коринфянам','I Corinthians'),(540,'2Co','2Кор','2 Коринфянам','II Corinthians'),
 (550,'Gal','Гал','Галатам','Galatians'),(560,'Eph','Еф','Ефесянам','Ephesians'),(570,'Php','Флп','Филиппийцам','Philippians'),
 (580,'Col','Кол','Колоссянам','Colossians'),(590,'1Th','1Фес','1 Фессалоникийцам','I Thessalonians'),
 (600,'2Th','2Фес','2 Фессалоникийцам','II Thessalonians'),(610,'1Ti','1Тим','1 Тимофею','I Timothy'),
 (620,'2Ti','2Тим','2 Тимофею','II Timothy'),(630,'Tit','Тит','Титу','Titus'),(640,'Phm','Флм','Филимону','Philemon'),
 (650,'Heb','Евр','Евреям','Hebrews'),(730,'Rev','Откр','Откровение','Revelation of John'),
]
BY_CODE = {b[1]: b for b in BOOKS}
BY_EN = {b[4]: b for b in BOOKS}
COLORS = {}
for n,*_ in BOOKS:
    COLORS[n] = '#d2a05a' if n < 470 else '#5a8fd2'

for _b in BOOKS:
    _e=_b[4]
    for r,a in (('III ','3 '),('II ','2 '),('I ','1 ')):
        if _e.startswith(r): BY_EN[a+_e[len(r):]]=_b; break
BY_EN['Revelation']=BY_EN['Revelation of John']
