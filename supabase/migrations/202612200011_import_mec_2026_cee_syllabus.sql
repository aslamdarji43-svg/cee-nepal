-- CEE Nepal - Official MEC Bachelor Level Common Entrance Examination Syllabus Import
-- Source: Government of Nepal, Medical Education Commission (MEC), Sanothimi, Bhaktapur
-- Document: Syllabus - Bachelor Level CEE 2020 (First rev: Mar 10, 2021; Second rev: Aug 18, 2025; Third rev: Apr 28, 2026)
-- Idempotently populates CEE / MECEE-BL chapters (units) and topics while preserving existing subject IDs and student progress.

do $$
declare
  v_cee_id uuid;
  v_phy_id uuid;
  v_chem_id uuid;
  v_bio_id uuid;
  v_mat_id uuid;
  v_chap_id uuid;
begin
  select id into v_cee_id from public.pathways where slug = 'cee-mecee-bl';
  if v_cee_id is null then
    raise exception 'CEE / MECEE-BL pathway not found.';
  end if;

  update public.pathways
  set
    description = 'Official Medical Education Commission (MEC) Bachelor Level Common Entrance Examination Syllabus (2020, 3rd revised April 28, 2026): 200 Single Best Response MCQs (Physics 50, Chemistry 50, Zoology 40, Botany 40, MAT 20), 3 hours, -0.25 negative marking per wrong response, 50th percentile pass mark, 50:30:20 recall/understanding/application difficulty ratio.',
    is_published = true
  where id = v_cee_id;

  select id into v_phy_id from public.subjects where pathway_id = v_cee_id and slug = 'physics' limit 1;
  select id into v_chem_id from public.subjects where pathway_id = v_cee_id and slug = 'chemistry' limit 1;
  select id into v_bio_id from public.subjects where pathway_id = v_cee_id and slug = 'biology' limit 1;
  select id into v_mat_id from public.subjects where pathway_id = v_cee_id and slug = 'mat' limit 1;

  -- Keep legacy sample placeholder chapters unpublished so students see the official MEC syllabus units cleanly
  -- while preserving any existing student_lesson_progress / questions foreign keys.
  update public.chapters
  set is_published = false
  where subject_id in (v_phy_id, v_chem_id, v_bio_id, v_mat_id)
    and slug like 'sample-%';

  -- ============================================================
  -- 1. PHYSICS (50 Questions)
  -- ============================================================
  if v_phy_id is not null then
    update public.subjects
    set description = 'MEC CEE Physics Syllabus (3rd rev. April 28, 2026) — 50 MCQs in Group I (40 MCQs in Groups II & III) across 6 core units.'
    where id = v_phy_id;

    -- Unit 1: Mechanics (10 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_phy_id, 'mechanics', 'Unit 1: Mechanics (10 Qs)', 'MEC CEE Physics Unit 1 — Physical quantities, kinematics, dynamics, rotational motion, fluids, circular/periodic motion, gravity, and elasticity.', 1, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'physical-quantities-vectors-scalars', 'Physical quantities, vectors and scalars', 'Precision, accuracy, significant figures, dimensional analysis; laws and calculations of vectors and scalars.', 'MEC CEE Physics Unit 1.1', 25, 1, true),
      (v_chap_id, 'kinematics', 'Kinematics', 'Concepts, calculations, and graphical treatment of linear and projectile motions in presence or absence of resistive force.', 'MEC CEE Physics Unit 1.2', 30, 2, true),
      (v_chap_id, 'dynamics', 'Dynamics', 'Newton''s laws, equilibrium, force, impulse, momentum, torque, work, energy, power, linear motion, collisions, and solid friction.', 'MEC CEE Physics Unit 1.3', 35, 3, true),
      (v_chap_id, 'rotational-dynamics', 'Rotational dynamics', 'Moment of inertia (rigid uniform rod), radius of gyration, torque, rotational work, energy, and power.', 'MEC CEE Physics Unit 1.4', 30, 4, true),
      (v_chap_id, 'fluid-statics-and-dynamics', 'Fluid statics and dynamics', 'Pressure, surface tension, energy, capillary action; Newton, Stokes, Poiseuille, and Bernoulli principles and applications.', 'MEC CEE Physics Unit 1.5', 30, 5, true),
      (v_chap_id, 'circular-and-periodic-motion', 'Circular and Periodic motion', 'Horizontal/vertical circle motion, centripetal force; SHM (period, frequency, amplitude, energy) and forced oscillations.', 'MEC CEE Physics Unit 1.6', 35, 6, true),
      (v_chap_id, 'gravity', 'Gravity', 'Laws, calculations, and graphical treatment of gravitation: force, acceleration, field strength, energy, and potential.', 'MEC CEE Physics Unit 1.7', 25, 7, true),
      (v_chap_id, 'elasticity', 'Elasticity', 'Strain, stress, moduli of elasticity, Poisson ratio, energy density, calculations and applications.', 'MEC CEE Physics Unit 1.8', 25, 8, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 2: Heat and thermodynamics (7 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_phy_id, 'heat-and-thermodynamics', 'Unit 2: Heat and thermodynamics (7 Qs)', 'MEC CEE Physics Unit 2 — Thermometry, thermal expansion, calorimetry, ideal gases, and laws of thermodynamics.', 2, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'thermal-energy-heat-flow-thermometers', 'Thermal energy, heat, temperature, heat flow & thermometers', 'Modes and laws (zeroth law, Stefan-Boltzmann); liquid-in-glass, resistance, and radiation thermometers.', 'MEC CEE Physics Unit 2.1', 25, 1, true),
      (v_chap_id, 'thermal-expansion', 'Thermal expansion', 'Linear, cubical, superficial, real and apparent expansions, calculations and applications.', 'MEC CEE Physics Unit 2.2', 20, 2, true),
      (v_chap_id, 'quantity-of-heat', 'Quantity of heat', 'Heat capacity, specific heat capacity, latent heats, triple point, calculations and applications.', 'MEC CEE Physics Unit 2.3', 25, 3, true),
      (v_chap_id, 'ideal-gas', 'Ideal gas', 'Molecular properties of ideal gas and calculations related to pressure, volume, temperature, rms speed, and energy.', 'MEC CEE Physics Unit 2.4', 25, 4, true),
      (v_chap_id, 'first-law-of-thermodynamics', 'First law of thermodynamics', 'Thermodynamic systems and adiabatic, isothermal, isochoric, and isobaric processes.', 'MEC CEE Physics Unit 2.5', 30, 5, true),
      (v_chap_id, 'second-law-of-thermodynamics', 'Second law of thermodynamics', 'Internal combustion heat engines, refrigerator, and concept of entropy.', 'MEC CEE Physics Unit 2.6', 25, 6, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 3: Waves and optics (8 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_phy_id, 'waves-and-optics', 'Unit 3: Waves and optics (8 Qs)', 'MEC CEE Physics Unit 3 — Wave motion, stationary waves, acoustics, reflection/refraction/dispersion, interference, diffraction, and polarization.', 3, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'wave-motion', 'Wave motion', 'Progressive waves, velocity of sound in solids, liquids, and gases and factors affecting velocity.', 'MEC CEE Physics Unit 3.1', 25, 1, true),
      (v_chap_id, 'stationary-waves', 'Stationary waves', 'Velocity, harmonics, and overtones in pipes and strings.', 'MEC CEE Physics Unit 3.2', 25, 2, true),
      (v_chap_id, 'acoustic-phenomena-reflection-refraction-dispersion', 'Acoustic phenomena, reflection, refraction & dispersion', 'Intensity, loudness, pitch, Doppler effect; curved mirrors, lenses, dispersion, chromatic aberration, and achromatism.', 'MEC CEE Physics Unit 3.3', 35, 3, true),
      (v_chap_id, 'interference', 'Interference', 'Conditions, applications, and Young''s double slit experiment calculations.', 'MEC CEE Physics Unit 3.4', 25, 4, true),
      (v_chap_id, 'diffraction-and-polarization', 'Diffraction and polarization', 'Single slit diffraction, diffraction grating, resolving power of optical instruments, polarization, and Brewster''s law.', 'MEC CEE Physics Unit 3.5', 25, 5, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 4: Current electricity and magnetism (9 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_phy_id, 'current-electricity-and-magnetism', 'Unit 4: Current electricity and magnetism (9 Qs)', 'MEC CEE Physics Unit 4 — DC circuits, thermoelectricity, AC circuits, magnetic materials, B-fields, and electromagnetic induction.', 4, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'electrical-quantities', 'Electrical quantities', 'Ohm''s and Joule''s laws, resistance, emf, potential difference, energy, and power.', 'MEC CEE Physics Unit 4.1', 20, 1, true),
      (v_chap_id, 'electrical-circuits', 'Electrical circuits', 'Kirchhoff''s laws, resistor combinations, Wheatstone bridge, meter bridge, potentiometer, and galvanometer conversions.', 'MEC CEE Physics Unit 4.2', 35, 2, true),
      (v_chap_id, 'thermoelectric-effect', 'Thermoelectric effect', 'Seebeck and Peltier effects and thermocouple calculations.', 'MEC CEE Physics Unit 4.3', 20, 3, true),
      (v_chap_id, 'alternating-currents', 'Alternating currents', 'Peak and rms AC, impedance, power, Q-factor, phase in LRC circuits, and diode bridge rectification.', 'MEC CEE Physics Unit 4.4', 30, 4, true),
      (v_chap_id, 'magnetic-properties-of-materials', 'Magnetic properties of materials', 'Domains, relative permeability, susceptibility, and hysteresis of dia-, para-, and ferromagnetic materials.', 'MEC CEE Physics Unit 4.5', 25, 5, true),
      (v_chap_id, 'magnetic-field', 'Magnetic field', 'B-field of straight conductor, circular coil, solenoid; force on moving charge/conductor and Hall effect.', 'MEC CEE Physics Unit 4.6', 30, 6, true),
      (v_chap_id, 'electromagnetic-induction', 'Electromagnetic induction', 'Faraday''s & Lenz''s laws, AC generator, transformer, eddy current, self/mutual inductance, and inductor energy.', 'MEC CEE Physics Unit 4.7', 30, 7, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 5: Electrostatics and capacitors (4 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_phy_id, 'electrostatics-and-capacitors', 'Unit 5: Electrostatics and capacitors (4 Qs)', 'MEC CEE Physics Unit 5 — Coulomb''s law, Gauss''s law, electric potential, and parallel-plate capacitors.', 5, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'electric-charge-and-electric-field', 'Electric charge and electric field', 'Electric field due to point charges, electrostatic induction, Coulomb''s law and applications.', 'MEC CEE Physics Unit 5.1', 25, 1, true),
      (v_chap_id, 'electric-field-strength-potential-energy', 'Electric field strength, potential and potential energy', 'Concepts, calculation, graphical analysis, and Gauss''s law applications.', 'MEC CEE Physics Unit 5.2', 25, 2, true),
      (v_chap_id, 'capacitors', 'Capacitors', 'Parallel plate capacitor, series/parallel combinations, energy density, and effect of dielectric.', 'MEC CEE Physics Unit 5.3', 25, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 6: Modern physics (12 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_phy_id, 'modern-physics', 'Unit 6: Modern physics (12 Qs)', 'MEC CEE Physics Unit 6 — Nuclear physics, electron, photons, wave-particle duality, radioactivity, semiconductors, and particle physics.', 6, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'nuclear-physics', 'Nuclear physics', 'Nucleus properties, mass defect, binding energy per nucleon, Einstein''s mass-energy relation, fusion and fission.', 'MEC CEE Physics Unit 6.1', 25, 1, true),
      (v_chap_id, 'electron', 'Electron', 'Motion of electron in electric/magnetic fields, Millikan''s oil drop and J.J. Thomson''s experiment.', 'MEC CEE Physics Unit 6.2', 25, 2, true),
      (v_chap_id, 'photon', 'Photon', 'Laws and calculations related to photon and photoelectric effect.', 'MEC CEE Physics Unit 6.3', 25, 3, true),
      (v_chap_id, 'wave-particle-duality', 'Wave particle duality', 'Bohr''s theory of hydrogen atom, spectral series, De-Broglie wave, uncertainty principle, X-rays, and Bragg''s law.', 'MEC CEE Physics Unit 6.4', 35, 4, true),
      (v_chap_id, 'radioactivity', 'Radioactivity', 'Properties of alpha/beta/gamma rays, half-life, mean life, carbon dating, medical uses, and radiation hazards.', 'MEC CEE Physics Unit 6.5', 25, 5, true),
      (v_chap_id, 'solid-and-semiconductor-device', 'Solid and semiconductor device', 'Energy bands, intrinsic/extrinsic semiconductors, p-n diode, rectifier, logic gates (AND, OR, NOT, NOR, NAND).', 'MEC CEE Physics Unit 6.6', 30, 6, true),
      (v_chap_id, 'particle-physics-and-recent-trends', 'Particle physics and recent trends', 'Particle, antiparticle, leptons, quarks, Higgs boson, nanotechnology, big bang theory, and Hubble law.', 'MEC CEE Physics Unit 6.7', 20, 7, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;
  end if;

  -- ============================================================
  -- 2. CHEMISTRY (50 Questions)
  -- ============================================================
  if v_chem_id is not null then
    update public.subjects
    set description = 'MEC CEE Chemistry Syllabus (3rd rev. April 28, 2026) — 50 MCQs in Group I (40 MCQs in Groups II & III) across 5 units.'
    where id = v_chem_id;

    -- Unit 1: Physical chemistry (17 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_chem_id, 'physical-chemistry', 'Unit 1: Physical chemistry (17 Qs)', 'MEC CEE Chemistry Unit 1 — Stoichiometry, atomic structure, bonding, states of matter, equilibria, kinetics, electrochemistry, thermodynamics, and nuclear chemistry.', 1, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'basic-concepts-in-chemistry', 'Basic Concepts in Chemistry', 'Atoms, molecules, valency, relative atomic/molecular mass, amu, radicals, empirical & molecular formulae.', 'MEC CEE Chemistry Unit 1.1', 20, 1, true),
      (v_chap_id, 'stoichiometry', 'Stoichiometry', 'Dalton''s theory, laws of stoichiometry, Avogadro''s law, mole concept, limiting reactants, percentage yield.', 'MEC CEE Chemistry Unit 1.2', 25, 2, true),
      (v_chap_id, 'atomic-structure', 'Atomic Structure', 'Rutherford & Bohr models, H-spectrum, de-Broglie, Heisenberg, quantum numbers, Aufbau, Pauli, Hund''s rule.', 'MEC CEE Chemistry Unit 1.3', 30, 3, true),
      (v_chap_id, 'classification-of-elements-and-periodicity', 'Classification of Elements and Periodicity', 'Modern periodic law, s/p/d/f blocks, isoelectronic species, atomic/ionic size, IE, EN, EA trends.', 'MEC CEE Chemistry Unit 1.4', 25, 4, true),
      (v_chap_id, 'chemical-bonding-and-shape-of-molecules', 'Chemical Bonding and Shape of Molecules', 'Ionic, covalent & coordinate bonds, VSEPR, VBT, hybridization, dipole moment, H-bonding, Vander Waal''s forces.', 'MEC CEE Chemistry Unit 1.5', 30, 5, true),
      (v_chap_id, 'redox-reaction', 'Redox Reaction', 'Oxidation number, balancing redox reactions by oxidation number and ion-electron methods.', 'MEC CEE Chemistry Unit 1.6', 25, 6, true),
      (v_chap_id, 'states-of-matter', 'States of Matter', 'Gas laws & real gas deviation; liquid vapour pressure, viscosity; crystalline/amorphous solids, 7 crystal systems, 14 Bravais lattices.', 'MEC CEE Chemistry Unit 1.7', 30, 7, true),
      (v_chap_id, 'chemical-equilibrium', 'Chemical Equilibrium', 'Law of mass action, Kp & Kc, reaction quotient, Le-Chatelier''s principle and applications.', 'MEC CEE Chemistry Unit 1.8', 25, 8, true),
      (v_chap_id, 'volumetric-analysis', 'Volumetric Analysis', 'Equivalent weights, percentage, g/L, normality, molarity, molality, ppm, mole fraction, normality equation.', 'MEC CEE Chemistry Unit 1.9', 30, 9, true),
      (v_chap_id, 'ionic-equilibrium', 'Ionic Equilibrium', 'Arrhenius, Bronsted-Lowry & Lewis concepts, Ostwald dilution, pH/pKa/pKb, common ion effect, Ksp, buffers, salt hydrolysis.', 'MEC CEE Chemistry Unit 1.10', 35, 10, true),
      (v_chap_id, 'chemical-kinetics', 'Chemical Kinetics', 'Rate laws, order & molecularity, zero & first order integrated equations & half-lives, collision theory, catalysis.', 'MEC CEE Chemistry Unit 1.11', 30, 11, true),
      (v_chap_id, 'electrochemistry', 'Electrochemistry', 'Electrolysis, standard electrode potential, SHE, calomel, Galvanic cell, primary/secondary & fuel cells.', 'MEC CEE Chemistry Unit 1.12', 30, 12, true),
      (v_chap_id, 'chemical-thermodynamics', 'Chemical Thermodynamics', 'First & second laws, enthalpy changes, Hess''s law, entropy, Gibbs free energy and spontaneity.', 'MEC CEE Chemistry Unit 1.13', 30, 13, true),
      (v_chap_id, 'nuclear-chemistry', 'Nuclear Chemistry', 'Radioactivity, types of nuclear reactions, radioisotopes, radio-carbon dating.', 'MEC CEE Chemistry Unit 1.14', 20, 14, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 2: Inorganic chemistry (10 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_chem_id, 'inorganic-chemistry', 'Unit 2: Inorganic chemistry (10 Qs)', 'MEC CEE Chemistry Unit 2 — Chemistry of Non-metals, Chemistry of Metals, and Bio-inorganic Chemistry.', 2, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'chemistry-of-non-metals', 'Chemistry of Non-metals', 'Hydrogen, heavy water, oxides, ozone; NH3, PH3, HNO3; halogens & HCl/HBr/HI; carbon/CO; H2S, SO2, H2SO4.', 'MEC CEE Chemistry Unit 2.1', 35, 1, true),
      (v_chap_id, 'chemistry-of-metals', 'Chemistry of Metals', 'Metallurgy, alkali & alkaline earth metals, 3d transition metals, CFT, extraction/properties of Cu, Zn, Hg, Ag, Fe, steel, corrosion.', 'MEC CEE Chemistry Unit 2.2', 35, 2, true),
      (v_chap_id, 'bio-inorganic-chemistry', 'Bio-inorganic Chemistry', 'Micro/macro nutrients, biological roles of Na, K, Mg, Zn, Cu, Co, Ni, Fe, Cr, Ca; Na-K pump; toxicity of Fe, As, Hg, Pb, Cd.', 'MEC CEE Chemistry Unit 2.3', 20, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 3: Organic chemistry (17 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_chem_id, 'organic-chemistry', 'Unit 3: Organic chemistry (17 Qs)', 'MEC CEE Chemistry Unit 3 — GOC, hydrocarbons, aromatics, haloalkanes, oxygen/nitrogen-containing functional groups, and organometallics.', 3, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'general-organic-chemistry', 'General Organic Chemistry', 'Classification, IUPAC, isomerism, bond fission, electrophiles/nucleophiles, carbocations/carbanions/radicals, inductive & resonance effects.', 'MEC CEE Chemistry Unit 3.1', 30, 1, true),
      (v_chap_id, 'hydrocarbons', 'Hydrocarbons', 'Cracking, octane/cetane numbers; preparation & reactions of alkanes, alkenes, and alkynes.', 'MEC CEE Chemistry Unit 3.2', 30, 2, true),
      (v_chap_id, 'aromatic-hydrocarbons', 'Aromatic Hydrocarbons', 'Aromaticity, resonance, preparation and chemical properties of benzene.', 'MEC CEE Chemistry Unit 3.3', 25, 3, true),
      (v_chap_id, 'haloalkanes-and-haloarenes', 'Haloalkanes and Haloarenes', 'Monohaloalkanes, SN1 and SN2 mechanisms, chloroform, and chlorobenzene.', 'MEC CEE Chemistry Unit 3.4', 25, 4, true),
      (v_chap_id, 'alcohols-and-phenols', 'Alcohols and Phenols', 'Monohydric alcohols, oxo-process, fermentation, types of ethanol, preparation and properties of phenol.', 'MEC CEE Chemistry Unit 3.5', 25, 5, true),
      (v_chap_id, 'ethers', 'Ethers', 'Nomenclature, isomerism, Williamson''s synthesis, and properties of diethyl ether.', 'MEC CEE Chemistry Unit 3.6', 15, 6, true),
      (v_chap_id, 'aldehydes-and-ketones', 'Aldehydes and Ketones', 'Aliphatic carbonyl compounds and preparation & properties of benzaldehyde.', 'MEC CEE Chemistry Unit 3.7', 25, 7, true),
      (v_chap_id, 'carboxylic-acid-and-derivatives', 'Carboxylic Acid and its Derivatives', 'Monocarboxylic acids, acid halides, acid anhydrides, amides, and esters.', 'MEC CEE Chemistry Unit 3.8', 25, 8, true),
      (v_chap_id, 'nitro-compounds', 'Nitro-compounds', 'Nomenclature, isomerism, preparation and properties of nitroalkanes and nitrobenzene.', 'MEC CEE Chemistry Unit 3.9', 20, 9, true),
      (v_chap_id, 'amine', 'Amine', 'Primary amines, basicity, Hoffmann''s separation method, preparation and properties of aniline.', 'MEC CEE Chemistry Unit 3.10', 25, 10, true),
      (v_chap_id, 'organometallic-compounds', 'Organometallic Compounds', 'Organo-lithium, organocopper, organocadmium, and preparation & properties of Grignard''s reagent.', 'MEC CEE Chemistry Unit 3.11', 20, 11, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 4: Applied chemistry (3 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_chem_id, 'applied-chemistry', 'Unit 4: Applied chemistry (3 Qs)', 'MEC CEE Chemistry Unit 4 — Industrial processes, compound applications, polymers, dyes, drugs, and fertilizers.', 4, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'applied-chemistry-manufacturing', 'Fundamentals of Applied Chemistry & Manufacturing Processes', 'Cement, paper & pulp; Ostwald, Haber, Contact, Diaphragm cell, Solvay, and urea processes.', 'MEC CEE Chemistry Unit 4.1', 25, 1, true),
      (v_chap_id, 'applications-of-compounds', 'Applications of Non-metals, Metals and Compounds', 'Industrial and laboratory reagents including bleaching powder, plaster of Paris, vitriols, formalin, chloropicrin, etc.', 'MEC CEE Chemistry Unit 4.2', 25, 2, true),
      (v_chap_id, 'chemistry-in-service-to-mankind', 'Chemistry in Service to Mankind', 'Polymers, dyes, drugs, pesticides, fertilizers, colloids, osmotic pressure, buffers, and medical radioisotopes.', 'MEC CEE Chemistry Unit 4.3', 20, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Unit 5: Analytical chemistry (3 Qs)
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_chem_id, 'analytical-chemistry', 'Unit 5: Analytical chemistry (3 Qs)', 'MEC CEE Chemistry Unit 5 — Qualitative chemical tests, separation techniques, and titrations.', 5, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'chemical-tests', 'Chemical Tests', 'Acid/basic radicals, unsaturation & functional groups, Lassaigne''s test, fat/protein/carbohydrate tests.', 'MEC CEE Chemistry Unit 5.1', 25, 1, true),
      (v_chap_id, 'separation-techniques', 'Separation Techniques', 'Filtration, sublimation, crystallization, fractional & vacuum distillation, paper chromatography, atmolysis.', 'MEC CEE Chemistry Unit 5.2', 20, 2, true),
      (v_chap_id, 'types-of-titration', 'Types of Titration', 'Acid-base, redox (permanganometric, iodometric, iodimetric), complexometric titrations and indicator selection.', 'MEC CEE Chemistry Unit 5.3', 25, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;
  end if;

  -- ============================================================
  -- 3. BIOLOGY (80 Questions = Zoology 40 + Botany 40)
  -- ============================================================
  if v_bio_id is not null then
    update public.subjects
    set description = 'MEC CEE Biology Syllabus (3rd rev. April 28, 2026) — 80 MCQs total: Zoology (8 units, 40 Qs) and Botany (9 units, 40 Qs).'
    where id = v_bio_id;

    -- Zoology Unit 1
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-evolutionary-biology', 'Zoology 1: Evolutionary Biology (3 Qs)', 'Origin of life, evidences of evolution, evolutionary theories, and human evolution.', 1, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'origin-evidences-theories-human-evolution', 'Origin of Life, Evidences, Theories & Human Evolution', 'Oparin-Haldane, Miller-Urey; morphological/anatomical/paleontological/embryological/biochemical evidences; Lamarckism, Darwinism, Neo-Darwinism; Ramapithecus to modern man.', 'MEC CEE Zoology Unit 1', 30, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 2
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-animal-diversity', 'Zoology 2: Animal Diversity and Classification (4 Qs)', 'Diagnostic features and classification from Protozoa to Chordata.', 2, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'protozoa-to-chordata', 'Classification from Protozoa to Chordata', 'Diagnostic features and phylum-level classification of Kingdom Animalia from Protozoa through Chordata.', 'MEC CEE Zoology Unit 2', 35, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 3
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-animal-tissues', 'Zoology 3: Animal Tissues and Histology (4 Qs)', 'Structure, location, and function of epithelial, connective, muscular, and nervous tissues.', 3, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'animal-tissues-histology', 'Epithelial, Connective, Muscular & Nervous Tissues', 'Structure, location, and functional characteristics of the four primary animal tissue types.', 'MEC CEE Zoology Unit 3', 30, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 4
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-selected-animals', 'Zoology 4: Study of Selected Animals (6 Qs)', 'Detailed biology of Plasmodium, Earthworm (Pheretima), and Frog (Rana).', 4, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'plasmodium-malaria', 'Plasmodium (Malaria Parasite)', 'Habitat, structure, life cycle, and malaria types.', 'MEC CEE Zoology Unit 4.1', 25, 1, true),
      (v_chap_id, 'earthworm-pheretima', 'Earthworm (Pheretima)', 'Morphology, body systems, physiology, and economic importance.', 'MEC CEE Zoology Unit 4.2', 25, 2, true),
      (v_chap_id, 'frog-rana', 'Frog (Rana)', 'Morphology, different body systems, and physiology.', 'MEC CEE Zoology Unit 4.3', 25, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 5
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-human-physiology', 'Zoology 5: Human Biology and Physiology (15 Qs)', 'MEC CEE Zoology highest-weightage unit covering all human organ systems and disorders.', 5, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'digestive-system', 'Digestive System', 'Alimentary canal, digestive glands, and physiology of digestion.', 'MEC CEE Zoology Unit 5.1', 25, 1, true),
      (v_chap_id, 'respiratory-system', 'Respiratory System', 'Respiratory organs, gas exchange and transport, regulation, and respiratory disorders.', 'MEC CEE Zoology Unit 5.2', 25, 2, true),
      (v_chap_id, 'circulatory-system', 'Circulatory System', 'Heart, cardiac cycle & output, heartbeat, arterial/venous system, blood groups, BP, cardiovascular disorders.', 'MEC CEE Zoology Unit 5.3', 30, 3, true),
      (v_chap_id, 'excretory-system', 'Excretory System', 'Excretory organs, urine formation, and renal disorders.', 'MEC CEE Zoology Unit 5.4', 25, 4, true),
      (v_chap_id, 'nervous-system', 'Nervous System', 'CNS, PNS, autonomic nervous system, and nerve impulse conduction.', 'MEC CEE Zoology Unit 5.5', 25, 5, true),
      (v_chap_id, 'sense-organs', 'Sense Organs (Eye & Ear)', 'Anatomy and physiology of human eye and ear.', 'MEC CEE Zoology Unit 5.6', 25, 6, true),
      (v_chap_id, 'endocrinology', 'Endocrinology', 'Endocrine glands, hormones, and hormonal disorders.', 'MEC CEE Zoology Unit 5.7', 25, 7, true),
      (v_chap_id, 'reproductive-system', 'Reproductive System', 'Reproductive organs, gametogenesis, ovarian and menstrual cycle.', 'MEC CEE Zoology Unit 5.8', 25, 8, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 6
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-microbial-diseases', 'Zoology 6: Microbial Diseases and Immunology (4 Qs)', 'Communicable diseases, innate/acquired immunity, antigens, antibodies, and vaccines.', 6, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'diseases-immunity-vaccines', 'Microbial Diseases, Immunity & Vaccines', 'Typhoid, TB, HIV, Cholera, Influenza, Hepatitis, Candidiasis; innate/acquired immunity; live attenuated, inactivated, toxoid vaccines.', 'MEC CEE Zoology Unit 6', 30, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 7
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-medical-technology', 'Zoology 7: Medical Technology and Applied Biology (2 Qs)', 'Tissue/organ transplantation, IVF, amniocentesis, transgenic animals, and applied microbiology.', 7, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'medical-tech-applied-microbiology', 'Medical Technology & Applied Microbiology', 'Transplantation, IVF, amniocentesis, transgenic animals; dairy/beverage microbes, water treatment, bio-control agents.', 'MEC CEE Zoology Unit 7', 25, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Zoology Unit 8
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'zoology-biota-conservation', 'Zoology 8: Biota, Environment and Conservation (2 Qs)', 'Animal behavior, pollution, adaptations, and conservation biology of Nepal.', 8, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'behavior-pollution-adaptations-conservation', 'Behavior, Pollution, Adaptations & Conservation Biology', 'Reflex actions, taxis, migration; air/water/soil pollution & pesticides; aquatic/terrestrial/volant adaptations; Ramsar, IUCN, Nepal protected areas & endangered species.', 'MEC CEE Zoology Unit 8', 25, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 1
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-basic-components', 'Botany 1: Basic Components of Life (2 Qs)', 'Structure, types, and biological role of carbohydrates, lipids, minerals, proteins, and enzymes.', 9, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'biomolecules-carbohydrates-lipids-proteins-enzymes', 'Carbohydrates, Lipids, Minerals, Proteins & Enzymes', 'Structure, types, and biological roles of essential biomolecules and enzymes.', 'MEC CEE Botany Unit 1', 25, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 2
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-biodiversity', 'Botany 2: Biodiversity (9 Qs)', 'Classification systems, Monera/Virus, Fungi/Lichens, Algae, Bryophytes, Pteridophytes, Gymnosperms, Angiosperms, and medicinal plants of Nepal.', 10, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'classification-monera-virus', 'Classification, Monera & Virus', '2-Kingdom, 5-Kingdom, 3-Domain systems; bacterial structure/nutrition/growth, Cyanobacteria, and viral types.', 'MEC CEE Botany Unit 2.1', 30, 1, true),
      (v_chap_id, 'fungi-lichens-algae', 'Fungi, Lichens & Algae', 'Fungal classes, Yeast & Mucor, Lichens; Chlorophyceae, Rhodophyceae, Phaeophyceae & Spirogyra.', 'MEC CEE Botany Unit 2.2', 30, 2, true),
      (v_chap_id, 'bryophytes-pteridophytes-gymnosperms', 'Bryophytes, Pteridophytes & Gymnosperms', 'Marchantia (Bryophyte), Dryopteris (Pteridophyte), and Pinus (Gymnosperm) characteristics and life cycles.', 'MEC CEE Botany Unit 2.3', 30, 3, true),
      (v_chap_id, 'angiosperms-families-economic-botany', 'Angiosperms, Plant Families & Medicinal Plants of Nepal', 'Morphology; Brassicaceae, Solanaceae, Fabaceae, Liliaceae; economic importance & Neem, Sarpagandha, Yarsagumba, Tulasi, Ginger.', 'MEC CEE Botany Unit 2.4', 35, 4, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 3
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-ecology-vegetation', 'Botany 3: Ecology & Vegetation (4 Qs)', 'Ecosystems, biogeochemical cycles, climate imbalances, Nepal forest types, succession, and ecological adaptations.', 11, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'ecosystems-cycles-vegetation-succession', 'Ecosystems, Biogeochemical Cycles, Succession & Adaptations', 'Pond/forest ecosystems; carbon & nitrogen cycles, greenhouse effect, acid rain, ozone depletion; forest types of Nepal, Hydrosere & Xerosere.', 'MEC CEE Botany Unit 3', 30, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 4
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-cell-biology', 'Botany 4: Cell Biology (5 Qs)', 'Prokaryotic vs eukaryotic cells, organelle structure & function, cell cycle, amitosis, mitosis, and meiosis.', 12, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'cell-structure-organelles-cell-division', 'Cell Organelles & Cell Division', 'Cell wall/membrane, mitochondria, chloroplasts, ER, Golgi, lysosome, ribosome, nucleus, chromosomes; cell cycle, mitosis & meiosis.', 'MEC CEE Botany Unit 4', 30, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 5
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-genetics', 'Botany 5: Genetics (6 Qs)', 'DNA/RNA, DNA replication, central dogma, Mendelian genetics, linkage, sex-linked inheritance, mutations, polyploidy, and genetic disorders.', 13, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'molecular-genetics-central-dogma', 'Genetic Material, Replication & Genetic Code', 'DNA and RNA structure/function, DNA replication, central dogma, and genetic code.', 'MEC CEE Botany Unit 5.1', 25, 1, true),
      (v_chap_id, 'mendelian-linkage-sex-linked', 'Mendelian Genetics, Linkage & Sex-linked Inheritance', 'Laws of inheritance, incomplete/co-dominance, crossing over, color blindness & Drosophila eye color.', 'MEC CEE Botany Unit 5.2', 30, 2, true),
      (v_chap_id, 'mutation-polyploidy-disorders', 'Mutation, Polyploidy & Genetic Disorders', 'Gene/chromosomal mutations, polyploidy, Down, Turner, Edward, Klinefelter syndromes, albinism, hemophilia.', 'MEC CEE Botany Unit 5.3', 25, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 6
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-plant-anatomy', 'Botany 6: Plant Anatomy (3 Qs)', 'Plant tissues, vascular bundles, and T.S./L.S. anatomy of monocot and dicot root, stem, and leaf.', 14, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'plant-tissues-vascular-bundles-anatomy', 'Plant Tissues & Monocot/Dicot Anatomy', 'Classification/functions of plant tissues, vascular bundles, and T.S./L.S. of monocot & dicot root, stem, leaf.', 'MEC CEE Botany Unit 6', 25, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 7
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-plant-physiology', 'Botany 7: Plant Physiology (6 Qs)', 'Water relations, transpiration, photosynthesis (C3 & C4), respiration (glycolysis, Krebs, ETS), plant growth regulators, and seed dormancy.', 15, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'water-relations-transpiration', 'Water Relations & Transpiration', 'Diffusion, DPD, osmosis, plasmolysis, water/osmotic/wall/turgor pressure, ascent of sap, guttation, wilting.', 'MEC CEE Botany Unit 7.1', 25, 1, true),
      (v_chap_id, 'photosynthesis', 'Photosynthesis', 'Photosystems I & II, light reactions, C3 & C4 cycles, photorespiration, limiting factors, bacterial photosynthesis.', 'MEC CEE Botany Unit 7.2', 30, 2, true),
      (v_chap_id, 'respiration-and-plant-growth', 'Respiration & Plant Growth Promoters', 'Aerobic/anaerobic respiration, glycolysis, Krebs cycle, ETS; auxin, gibberellins, cytokinins, seed germination & dormancy.', 'MEC CEE Botany Unit 7.3', 30, 3, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 8
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-developmental-botany', 'Botany 8: Developmental Botany (2 Qs)', 'Asexual reproduction, sporogenesis, gametogenesis, pollination, fertilization, embryo, and endosperm.', 16, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'angiosperm-reproduction-embryo-endosperm', 'Pollination, Fertilization, Embryo & Endosperm', 'Sporogenesis, gametogenesis, pollination types, double fertilization, monocot/dicot embryo & endosperm functions.', 'MEC CEE Botany Unit 8', 25, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    -- Botany Unit 9
    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_bio_id, 'botany-applied-botany', 'Botany 9: Applied Botany (3 Qs)', 'Plant tissue culture, genetic engineering, biofertilizers, green manures, plant breeding, and food security.', 17, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'tissue-culture-genetic-engineering-biofertilizers', 'Plant Tissue Culture, Genetic Engineering & Biofertilizers', 'Applications of plant tissue culture, genetic engineering, biofertilizers, green manures, and bio-engineering.', 'MEC CEE Botany Unit 9', 25, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;
  end if;

  -- ============================================================
  -- 4. MENTAL AGILITY TEST (MAT) (20 Questions)
  -- ============================================================
  if v_mat_id is not null then
    update public.subjects
    set description = 'MEC CEE Mental Agility Test (MAT) Syllabus (3rd rev. April 28, 2026) — 20 MCQs (5 questions per unit across all bachelor programs).'
    where id = v_mat_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_mat_id, 'mat-verbal-reasoning', 'Unit 1: Verbal reasoning (5 Qs)', 'Direction sense, coding, blood relations, syllogism, and verbal comprehension.', 1, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'verbal-reasoning-topics', 'Verbal Reasoning Fundamentals', 'Direction, coding-decoding, analogy, classification, and verbal reasoning problems.', 'MEC CEE MAT Unit 1', 20, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_mat_id, 'mat-numerical-reasoning', 'Unit 2: Numerical reasoning (5 Qs)', 'Percentages, ratios, averages, geometry area/volume changes, and quantitative reasoning.', 2, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'numerical-reasoning-topics', 'Numerical Reasoning Fundamentals', 'Percentages, ratios, proportions, quantitative speed math, and word problems.', 'MEC CEE MAT Unit 2', 20, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_mat_id, 'mat-logical-sequencing', 'Unit 3: Logical sequencing (5 Qs)', 'Number sequences, letter series, and alphanumeric progression patterns.', 3, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'logical-sequencing-topics', 'Number & Letter Series Sequencing', 'Recognizing arithmetic, alternating, and multi-step sequence rules.', 'MEC CEE MAT Unit 3', 20, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_mat_id, 'mat-spatial-abstract-reasoning', 'Unit 4: Spatial relation / Abstract reasoning (5 Qs)', '2D nets to 3D shapes, pattern matrices, mirror/water images, and figure series.', 4, true)
    on conflict (subject_id, slug) do update set title = excluded.title, description = excluded.description, display_order = excluded.display_order, is_published = true
    returning id into v_chap_id;
    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published) values
      (v_chap_id, 'spatial-abstract-reasoning-topics', '2D-to-3D Nets & Abstract Figure Matrices', 'Cube/net folding, visual rotation, and missing matrix pattern reasoning.', 'MEC CEE MAT Unit 4', 20, 1, true)
    on conflict (chapter_id, slug) do update set title = excluded.title, summary = excluded.summary, display_order = excluded.display_order, is_published = true;
  end if;
end $$;
