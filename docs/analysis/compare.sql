-- Run once per data set. Collapse trims within a model before comparing years.
WITH model_year AS (
    SELECT manufacturer, model, year, AVG(hwy) AS mpg, COUNT(*) AS n
    FROM cars
    GROUP BY manufacturer, model, year
)
SELECT a.manufacturer, a.model, a.n AS records_1999, b.n AS records_2008,
       a.mpg AS mpg_1999, b.mpg AS mpg_2008, b.mpg - a.mpg AS change_mpg
FROM model_year a
JOIN model_year b ON b.manufacturer = a.manufacturer AND b.model = a.model
WHERE a.year = 1999 AND b.year = 2008
ORDER BY change_mpg DESC, a.manufacturer, a.model;
