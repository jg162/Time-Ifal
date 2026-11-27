-- ===============================================================
-- RESTAURAÇÃO DE DADOS: TIME IFAL (Exportado do SQLite local)
-- Execute este script no SQL Editor do painel Supabase para
-- restaurar todos os atletas, times e avaliações.
-- ===============================================================

-- 1. TIMES (9)
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_igd7ekfmw5fnxqc', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-4621', 'usr_teste_capitao_1793997286787', '2026-11-06T20:34:46.788Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_r9x6o9kmw5foedb', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-5434', 'usr_teste_capitao_1793997308349', '2026-11-06T20:35:08.351Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_3o97f5emw5foy7g', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-2124', 'usr_teste_capitao_1793997334058', '2026-11-06T20:35:34.060Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_5wi6zhomw5fptjw', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-4939', 'usr_teste_capitao_1793997374683', '2026-11-06T20:36:14.684Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_61lrg0lmw5fybpd', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-6975', 'usr_teste_capitao_1793997771453', '2026-11-06T20:42:51.457Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_9g0tyz4mw5giw8y', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-5354', 'usr_teste_capitao_1793998731198', '2026-11-06T20:58:51.202Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_acwtk6amwaxeg5b', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-7211', 'usr_teste_capitao_1794329408055', '2026-11-10T16:50:08.063Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_alhkmj4mwayty3m', 'Time IFAL Master', 'Time principal de alto rendimento', 'TIME-5603', 'usr_teste_capitao_1794331810785', '2026-11-10T17:30:10.786Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;
INSERT INTO teams (id, name, description, code, created_by, created_at)
VALUES ('team_7scvswzmwayusu0', 'Time Privacidade IFAL', 'Testes', 'TIME-1905', 'athlete-matheus-santos', '2026-11-10T17:30:50.616Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, code = EXCLUDED.code;

-- 2. USUÁRIOS / ATLETAS (18)
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('athlete-matheus-santos', 'matheus.santos@ifal.edu.br', '$2b$10$bbwOEHFmY5Vbz5SPRB4XfOxsLiTDREZDIxHlVK4WG00rqetOhzzVq', 'Matheus Santos', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', '2026-11-06T01:46:07.168Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('athlete-gabriel-silva', 'gabriel.silva@ifal.edu.br', '$2b$10$bbwOEHFmY5Vbz5SPRB4XfOxsLiTDREZDIxHlVK4WG00rqetOhzzVq', 'Gabriel Silva', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', '2026-11-06T01:46:07.178Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('athlete-lucas-oliveira', 'lucas.oliveira@ifal.edu.br', '$2b$10$bbwOEHFmY5Vbz5SPRB4XfOxsLiTDREZDIxHlVK4WG00rqetOhzzVq', 'Lucas Oliveira', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', '2026-11-06T01:46:07.181Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('athlete-rafael-costa', 'rafael.costa@ifal.edu.br', '$2b$10$bbwOEHFmY5Vbz5SPRB4XfOxsLiTDREZDIxHlVK4WG00rqetOhzzVq', 'Rafael Costa', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80', '2026-11-06T01:46:07.185Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('athlete-thiago-almeida', 'thiago.almeida@ifal.edu.br', '$2b$10$bbwOEHFmY5Vbz5SPRB4XfOxsLiTDREZDIxHlVK4WG00rqetOhzzVq', 'Thiago Almeida', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80', '2026-11-06T01:46:07.197Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('test-user-1793929755568', 'atleta.teste.1793929755445@ifal.edu.br', '$2b$10$4bcOkIZcebWs6jsCV8sto.mXx00zZ.XQTZCtXIVtmSclAeHecqXGe', 'Carlos Eduardo Teste', NULL, '2026-11-06T01:49:15.568Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_teste_capitao_1793997286787', 'capitao.1793997286787@ifal.edu.br', '$2b$10$1nC.dpqT48JRX4seQtdBLe6WXXH5T3zzqgiUZx5M1aJoG8C8/wqq6', 'Capitão Teste', NULL, '2026-11-06T20:34:46.787Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_atleta_membro_1793997286791', 'atleta.1793997286791@ifal.edu.br', '$2b$10$1nC.dpqT48JRX4seQtdBLe6WXXH5T3zzqgiUZx5M1aJoG8C8/wqq6', 'Atleta Membro', NULL, '2026-11-06T20:34:46.791Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_teste_capitao_1793997308349', 'capitao.1793997308349@ifal.edu.br', '$2b$10$33J8tqe/QR6.j5GohMDKjeJsJPf.bzLEHIosnF0wg7/yrYj.3z4.e', 'Capitão Teste', NULL, '2026-11-06T20:35:08.349Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_atleta_membro_1793997308353', 'atleta.1793997308353@ifal.edu.br', '$2b$10$33J8tqe/QR6.j5GohMDKjeJsJPf.bzLEHIosnF0wg7/yrYj.3z4.e', 'Atleta Membro', NULL, '2026-11-06T20:35:08.353Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_teste_capitao_1793997334058', 'capitao.1793997334058@ifal.edu.br', '$2b$10$0LUHJxCgOl8ig2ikvkvvtutMQZmOvLB.KymsvRISVszR.SvfZS0/.', 'Capitão Teste', NULL, '2026-11-06T20:35:34.058Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_atleta_membro_1793997334063', 'atleta.1793997334064@ifal.edu.br', '$2b$10$0LUHJxCgOl8ig2ikvkvvtutMQZmOvLB.KymsvRISVszR.SvfZS0/.', 'Atleta Membro', NULL, '2026-11-06T20:35:34.064Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('test-user-1794329383770', 'atleta.teste.1794329383675@ifal.edu.br', '$2b$10$cFPsfqOOuRf5f66jk5TuaenYM1eUy9HiU1DVtTyHmYuMMcUC02gee', 'Carlos Eduardo Teste', NULL, '2026-11-10T16:49:43.770Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_h624zk5mwayqjt9', 'capitao.ifal.1794331652094@aluno.ifal.edu.br', '$2b$10$eHcgQxpk9A3zhORFUP7lceB2s6zem8vebcDRZy9ixdePg365DyQU.', 'Lucas Capitão IFAL', 'https://api.dicebear.com/7.x/bottts/svg?seed=Lucas%20Capit%C3%A3o%20IFAL', '2026-11-10T17:27:32.301Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('usr_729whpnmwayqjvz', 'atleta.ifal.1794331652094@aluno.ifal.edu.br', '$2b$10$7FFqUQwR1d.PgCg/SEbkXu1tt3cCHKSS6ux6XDlIgMr4A4WPG33ES', 'Gabriel Ponteiro IFAL', 'https://api.dicebear.com/7.x/bottts/svg?seed=Gabriel%20Ponteiro%20IFAL', '2026-11-10T17:27:32.399Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('test-user-1794331762043', 'atleta.teste.1794331761948@ifal.edu.br', '$2b$10$uOtgPADmm76dTeZCErO79Op7AOZzvEvXLjl0X0i7iHov8tS3TANmC', 'Carlos Eduardo Teste', NULL, '2026-11-10T17:29:22.043Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('test-user-1794331799266', 'atleta.teste.1794331799177@ifal.edu.br', '$2b$10$YkWOF5UjujBmN2G0yEKcH./nMVDd4QwSyCG0evHnt4HMoatFQQ3cm', 'Carlos Eduardo Teste', NULL, '2026-11-10T17:29:59.266Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;
INSERT INTO users (id, email, password_hash, name, avatar_url, created_at)
VALUES ('test-user-1794331850499', 'atleta.teste.1794331850416@ifal.edu.br', '$2b$10$Rx5bj3o74lRpu3UahyUadezzoYJkEWGs7Y4oGnwMIqtzj8wHypCgG', 'Carlos Eduardo Teste', NULL, '2026-11-10T17:30:50.499Z')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, avatar_url = EXCLUDED.avatar_url;

-- 3. PERFIS DE ATLETAS (7)
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'test-user-1793929755568', 'Carlos Eduardo Teste', '2001-08-20', 'Oposto', '["Viagem","Híbrido"]', 'Atingir 345cm de alcance',
  '', 0, 1, 1, 1,
  0, 1, 1, 0,
  NULL, NULL, '2026-11-06T01:49:15.679Z'
) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'test-user-1794329383770', 'Carlos Eduardo Teste', '2001-08-20', 'Oposto', '["Viagem","Híbrido"]', 'Ser titular da equipe',
  '', 1, 1, 1, 1,
  1, 1, 1, 0,
  NULL, NULL, '2026-11-10T16:49:43.779Z'
) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'usr_h624zk5mwayqjt9', 'Lucas Capitão IFAL', NULL, 'Ponteiro', '["Flutuante pulando"]', '',
  '', 1, 1, 1, 1,
  1, 1, 1, 0,
  'lucas-capitao-ifal', NULL, '2026-11-10T17:27:32.301Z'
) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'usr_729whpnmwayqjvz', 'Gabriel Ponteiro IFAL', NULL, 'Ponteiro', '["Flutuante pulando"]', '',
  '', 1, 1, 1, 1,
  1, 1, 1, 0,
  'gabriel-ponteiro-ifal', NULL, '2026-11-10T17:27:32.399Z'
) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'test-user-1794331762043', 'Carlos Eduardo Teste', '2001-08-20', 'Oposto', '["Viagem","Híbrido"]', 'Ser titular da equipe',
  '', 1, 1, 1, 1,
  1, 1, 1, 0,
  NULL, NULL, '2026-11-10T17:29:22.046Z'
) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'test-user-1794331799266', 'Carlos Eduardo Teste', '2001-08-20', 'Oposto', '["Viagem","Híbrido"]', 'Atingir 345cm de alcance',
  '5 anos', 0, 1, 1, 1,
  0, 1, 1, 0,
  'carlos-eduardo-teste', NULL, '2026-11-10T17:29:59.350Z'
) ON CONFLICT (user_id) DO NOTHING;
INSERT INTO profiles (
  user_id, full_name, birth_date, preferred_position, serve_types, bio_goals,
  practice_time, show_weight, show_height, show_reach, show_wingspan,
  show_goals, show_evaluations, show_in_rankings, public_card_enabled,
  public_card_slug, avatar_url, updated_at
) VALUES (
  'test-user-1794331850499', 'Carlos Eduardo Teste', '2001-08-20', 'Oposto', '["Viagem","Híbrido"]', 'Atingir 345cm de alcance',
  '5 anos', 0, 1, 1, 1,
  0, 1, 1, 0,
  'carlos-eduardo-teste-1', NULL, '2026-11-10T17:30:50.620Z'
) ON CONFLICT (user_id) DO NOTHING;

-- 4. MEMBROS DE TIMES (8)
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_8ufzg6qmw5fnxqd', 'team_igd7ekfmw5fnxqc', 'usr_teste_capitao_1793997286787', 'capitao', '2026-11-06T20:34:46.789Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_tyuba8bmw5fnxqf', 'team_igd7ekfmw5fnxqc', 'usr_atleta_membro_1793997286791', 'atleta', '2026-11-06T20:34:46.791Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_0rge2t6mw5foedc', 'team_r9x6o9kmw5foedb', 'usr_teste_capitao_1793997308349', 'capitao', '2026-11-06T20:35:08.352Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_nvc2h9hmw5foede', 'team_r9x6o9kmw5foedb', 'usr_atleta_membro_1793997308353', 'atleta', '2026-11-06T20:35:08.354Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_ebv34l3mw5foy7h', 'team_3o97f5emw5foy7g', 'usr_teste_capitao_1793997334058', 'capitao', '2026-11-06T20:35:34.061Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_4ccv8bcmw5foy7k', 'team_3o97f5emw5foy7g', 'usr_atleta_membro_1793997334063', 'atleta', '2026-11-06T20:35:34.064Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_hntxoeqmwayusu1', 'team_7scvswzmwayusu0', 'athlete-matheus-santos', 'capitao', '2026-11-10T17:30:50.617Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO team_members (id, team_id, user_id, role, joined_at)
VALUES ('tm_7nc4bxumwayusu1', 'team_7scvswzmwayusu0', 'test-user-1794331850499', 'atleta', '2026-11-10T17:30:50.617Z')
ON CONFLICT (id) DO NOTHING;

-- 5. AVALIAÇÕES FÍSICAS (3)
INSERT INTO evaluations (
  id, user_id, evaluation_date, weight, height, wingspan, standing_reach,
  jumping_reach, vertical_jump, attack_reach, block_reach, bmi, created_at
) VALUES (
  'eval-test-2-1793929755671', 'test-user-1793929755568', '2026-03-15', 89.2, 196, 202, NULL,
  NULL, 89, NULL, NULL, 23.2, '2026-11-06T01:49:15.671Z'
) ON CONFLICT (id) DO NOTHING;
INSERT INTO evaluations (
  id, user_id, evaluation_date, weight, height, wingspan, standing_reach,
  jumping_reach, vertical_jump, attack_reach, block_reach, bmi, created_at
) VALUES (
  'eval-test-2-1794331799348', 'test-user-1794331799266', '2026-03-15', 89.2, 196, 202, NULL,
  NULL, 89, 349, 339, 23.2, '2026-11-10T17:29:59.348Z'
) ON CONFLICT (id) DO NOTHING;
INSERT INTO evaluations (
  id, user_id, evaluation_date, weight, height, wingspan, standing_reach,
  jumping_reach, vertical_jump, attack_reach, block_reach, bmi, created_at
) VALUES (
  'eval-test-2-1794331850615', 'test-user-1794331850499', '2026-03-15', 89.2, 196, 202, NULL,
  NULL, 89, 349, 339, 23.2, '2026-11-10T17:30:50.615Z'
) ON CONFLICT (id) DO NOTHING;

-- 6. CONQUISTAS (2)
INSERT INTO achievements (id, user_id, achievement_key, unlocked_at)
VALUES ('ach_bb24baa83450', 'athlete-matheus-santos', 'first_evaluation', '2026-11-06T17:58:09.717Z')
ON CONFLICT (id) DO NOTHING;
INSERT INTO achievements (id, user_id, achievement_key, unlocked_at)
VALUES ('ach_581b57c90384', 'athlete-matheus-santos', 'jump_record', '2026-11-06T17:58:09.717Z')
ON CONFLICT (id) DO NOTHING;

