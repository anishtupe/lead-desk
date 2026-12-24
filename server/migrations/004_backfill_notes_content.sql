-- 003 did not copy old notes. Fill only the empty ones.
UPDATE notes SET content = body WHERE content IS NULL;