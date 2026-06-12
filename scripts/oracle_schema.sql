-- MarginTrend Metrics Oracle Schema
-- Bu script MT_METRICS tablosu ve ilgili nesneleri olusturur

-- Sequence
CREATE SEQUENCE MT_METRICS_SEQ
    START WITH 1
    INCREMENT BY 1
    NOCACHE
    NOCYCLE;

-- Ana tablo
CREATE TABLE MT_METRICS (
    id              NUMBER(19) PRIMARY KEY,
    process_id      VARCHAR2(100) NOT NULL,
    metric_name     VARCHAR2(255) NOT NULL,
    metric_value    NUMBER(19,4) NOT NULL,
    labels          CLOB,
    timestamp       TIMESTAMP WITH TIME ZONE NOT NULL,
    sequence_id     NUMBER(19) NOT NULL
);

-- Indexler
CREATE INDEX IX_MT_METRICS_PROCESS_SEQ ON MT_METRICS(process_id, sequence_id);
CREATE INDEX IX_MT_METRICS_PROCESS_TS ON MT_METRICS(process_id, timestamp);
CREATE INDEX IX_MT_METRICS_SEQ ON MT_METRICS(sequence_id);

-- Son metrikler icin view
CREATE OR REPLACE VIEW VW_MT_LAST_METRICS AS
SELECT m.*
FROM MT_METRICS m
INNER JOIN (
    SELECT process_id, MAX(sequence_id) AS max_seq
    FROM MT_METRICS
    GROUP BY process_id
) latest ON m.process_id = latest.process_id AND m.sequence_id = latest.max_seq;

-- Tablespace ve retention policy icin ornek (ihtiyaca gore duzenleyin)
-- ALTER TABLE MT_METRICS MOVE TABLESPACE your_tablespace;

-- Eski verileri temizlemek icin ornek job (ihtiyaca gore duzenleyin)
-- 30 gunluk veri tutma
/*
CREATE OR REPLACE PROCEDURE MT_CLEANUP_OLD_METRICS AS
BEGIN
    DELETE FROM MT_METRICS 
    WHERE timestamp < SYSTIMESTAMP - INTERVAL '30' DAY;
    COMMIT;
END;
/
*/

-- Yetkilendirme (schema adini degistirin)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON MT_METRICS TO your_app_user;
-- GRANT SELECT ON MT_METRICS_SEQ TO your_app_user;
-- GRANT SELECT ON VW_MT_LAST_METRICS TO your_app_user;
