ALTER TABLE inspection_results
  ADD COLUMN checklist_item_code_snapshot VARCHAR(80) NOT NULL DEFAULT '',
  ADD COLUMN checklist_item_label_snapshot VARCHAR(500) NOT NULL DEFAULT '',
  ADD COLUMN category_code_snapshot VARCHAR(60) NOT NULL DEFAULT '',
  ADD COLUMN category_name_snapshot VARCHAR(160) NOT NULL DEFAULT '',
  ADD COLUMN is_critical_safety_snapshot BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE inspection_results r
JOIN checklist_items item ON item.id = r.checklist_item_id
JOIN checklist_categories category ON category.id = item.category_id
SET r.checklist_item_code_snapshot = item.code,
    r.checklist_item_label_snapshot = item.label,
    r.category_code_snapshot = category.code,
    r.category_name_snapshot = category.name,
    r.is_critical_safety_snapshot = item.is_critical_safety;
