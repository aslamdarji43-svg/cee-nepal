-- MEC Revised 2026 Program Group selection per student profile
-- Supports Group I (MBBS/BDS/BSc Nursing/Midwifery - default), Group II (Allied Health/BAMS/MLT/MIT/BPT/BPharm/Optometry),
-- Group III (BPH), and Group IV (BNS/BMS).

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS cee_program_group text NOT NULL DEFAULT 'group_1_mbbs'
    CHECK (cee_program_group IN ('group_1_mbbs', 'group_2_allied', 'group_3_bph', 'group_4_bns'));
