-- Sesiones con token validado en el servidor (auditoría final).
-- Antes el login generaba un token que nunca se guardaba ni se revisaba.
CREATE TABLE IF NOT EXISTS sesiones (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  usuario_id INT NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expira_en DATETIME NOT NULL,
  INDEX idx_sesiones_usuario (usuario_id),
  CONSTRAINT fk_sesiones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
