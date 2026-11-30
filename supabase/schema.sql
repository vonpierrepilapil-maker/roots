-- ============================================================================
-- ROOTS: Urban Forestry AI & Canopy Telemetry Portal (Ormoc City, Leyte)
-- Supabase PostgreSQL Schema, RLS Policies, Realtime & Seed Data
-- Run this script once in your Supabase Dashboard -> SQL Editor:
--   https://supabase.com/dashboard/project/fmpkqmhqlhdpgtfuujzy/sql/new
-- ============================================================================

-- 1. PARCELS (Ormoc City Reforestation Sites + Resident Custom GPS Pins)
CREATE TABLE IF NOT EXISTS public.parcels (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  barangay TEXT NOT NULL DEFAULT 'Ormoc City Proper',
  zone TEXT NOT NULL DEFAULT 'Urban Reforestation Zone',
  soil TEXT NOT NULL CHECK (soil IN ('loam', 'clay', 'sandy', 'rocky')),
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN 10.9200 AND 11.2000),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN 124.4800 AND 124.7600),
  x INTEGER NOT NULL DEFAULT 450,
  y INTEGER NOT NULL DEFAULT 300,
  w INTEGER NOT NULL DEFAULT 110,
  h INTEGER NOT NULL DEFAULT 80,
  heat_island_index INTEGER NOT NULL DEFAULT 70 CHECK (heat_island_index BETWEEN 0 AND 100),
  stormwater_priority TEXT NOT NULL DEFAULT 'Moderate',
  max_area_m2 INTEGER NOT NULL DEFAULT 800,
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  polygon_geojson JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.parcels ADD COLUMN IF NOT EXISTS polygon_geojson JSONB;

-- 2. SPECIES (Philippine & Ormoc Native Reforestation Species Catalog)
CREATE TABLE IF NOT EXISTS public.species (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  soils JSONB NOT NULL DEFAULT '["loam"]'::jsonb,
  mature_height TEXT NOT NULL,
  canopy_spread TEXT NOT NULL,
  carbon_per_year NUMERIC(6,2) NOT NULL,
  stormwater_gal_per_year INTEGER NOT NULL,
  drought_tolerance TEXT NOT NULL,
  wildlife_value TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  best_for TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PROPOSALS (Site Proposals & CENRO Forester Adjudication Trail)
CREATE TABLE IF NOT EXISTS public.proposals (
  id TEXT PRIMARY KEY,
  parcel_id TEXT NOT NULL,
  name TEXT NOT NULL,
  barangay TEXT NOT NULL DEFAULT 'Ormoc City',
  size INTEGER NOT NULL CHECK (size BETWEEN 20 AND 50000),
  notes TEXT NOT NULL DEFAULT '',
  submitted_by TEXT NOT NULL DEFAULT 'Community Resident',
  submitted_at DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  selected_species JSONB NOT NULL DEFAULT '[]'::jsonb,
  volunteer_hours INTEGER NOT NULL DEFAULT 20,
  lat DOUBLE PRECISION CHECK (lat IS NULL OR (lat BETWEEN 10.9200 AND 11.2000)),
  lng DOUBLE PRECISION CHECK (lng IS NULL OR (lng BETWEEN 124.4800 AND 124.7600)),
  viability_score INTEGER NOT NULL DEFAULT 70,
  reviewer_notes TEXT NOT NULL DEFAULT '',
  reviewed_at DATE,
  reviewed_by TEXT,
  review_conditions TEXT NOT NULL DEFAULT '',
  custom_parcel JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PLANTING_EVENTS (Approved Ormoc Planting Drives & Tool Allocation)
CREATE TABLE IF NOT EXISTS public.planting_events (
  id TEXT PRIMARY KEY,
  proposal_id TEXT REFERENCES public.proposals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  barangay TEXT NOT NULL,
  event_date DATE NOT NULL DEFAULT CURRENT_DATE,
  meeting_point TEXT NOT NULL,
  max_volunteers INTEGER NOT NULL DEFAULT 40,
  qr_token TEXT NOT NULL UNIQUE,
  tools_summary TEXT NOT NULL DEFAULT 'Shovels, seedling trays, organic mulch bags, watering cans',
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. VOLUNTEER_ATTENDANCE (Mobile QR Check-in & WLC NSTP Service Credit Ledger)
CREATE TABLE IF NOT EXISTS public.volunteer_attendance (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES public.planting_events(id) ON DELETE CASCADE,
  volunteer_name TEXT NOT NULL,
  organization TEXT NOT NULL DEFAULT 'WLC NSTP-CWTS',
  student_id TEXT DEFAULT '',
  hours_credited NUMERIC(5,2) NOT NULL DEFAULT 4.0,
  check_in_method TEXT NOT NULL DEFAULT 'qr_scan' CHECK (check_in_method IN ('qr_scan', 'manual')),
  qr_code_payload TEXT NOT NULL,
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_volunteer_attendance_unique_qr
  ON public.volunteer_attendance (event_id, LOWER(qr_code_payload));

-- 6. DRONE_SURVEYS (Aerial Photogrammetry Canopy Survival Telemetry)
CREATE TABLE IF NOT EXISTS public.drone_surveys (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  survey_date DATE NOT NULL DEFAULT CURRENT_DATE,
  drone_model TEXT NOT NULL DEFAULT 'DJI Mini 3 Pro (4K Orthomosaic)',
  pilot_name TEXT NOT NULL DEFAULT 'WLC-CENRO Aerial Survey Team',
  altitude_m INTEGER NOT NULL DEFAULT 45,
  saplings_planted INTEGER NOT NULL,
  saplings_surviving INTEGER NOT NULL,
  survival_rate_pct NUMERIC(5,2) NOT NULL,
  canopy_coverage_pct NUMERIC(5,2) NOT NULL,
  ndvi_health_index NUMERIC(4,2) NOT NULL DEFAULT 0.72,
  estimated_carbon_kg NUMERIC(8,2) NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.drone_surveys ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- Optional Supabase Storage bucket for field canopy photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('canopy-photos', 'canopy-photos', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public read canopy-photos" ON storage.objects;
  CREATE POLICY "Public read canopy-photos" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'canopy-photos');
  DROP POLICY IF EXISTS "Public insert canopy-photos" ON storage.objects;
  CREATE POLICY "Public insert canopy-photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'canopy-photos');
EXCEPTION
  WHEN undefined_table OR insufficient_privilege THEN NULL;
END $$;

-- Updated-at trigger for proposals
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_proposals_updated_at ON public.proposals;
CREATE TRIGGER trg_proposals_updated_at
  BEFORE UPDATE ON public.proposals
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security (RLS) with open capstone operational policies
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.parcels,
  public.species,
  public.proposals,
  public.planting_events,
  public.volunteer_attendance,
  public.drone_surveys
TO anon, authenticated;

ALTER TABLE public.parcels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.species ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planting_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drone_surveys ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['parcels', 'species', 'proposals', 'planting_events', 'volunteer_attendance', 'drone_surveys']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public read %I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public read %I" ON public.%I FOR SELECT TO anon, authenticated USING (true);', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Public insert %I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public insert %I" ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (true);', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Public update %I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public update %I" ON public.%I FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Public delete %I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public delete %I" ON public.%I FOR DELETE TO anon, authenticated USING (true);', tbl, tbl);
  END LOOP;
END $$;

-- Enable Supabase Realtime replication safely
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['parcels', 'proposals', 'planting_events', 'volunteer_attendance', 'drone_surveys']
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', tbl);
    EXCEPTION
      WHEN duplicate_object THEN NULL;
      WHEN undefined_object THEN NULL;
    END;
  END LOOP;
END $$;

-- ============================================================================
-- SEED DATA: ORMOC CITY PARCELS, NATIVE SPECIES, PROPOSALS, EVENTS & TELEMETRY
-- ============================================================================

INSERT INTO public.parcels (id, label, barangay, zone, soil, lat, lng, x, y, w, h, heat_island_index, stormwater_priority, max_area_m2, is_custom)
VALUES
  ('p1', 'WLC A. Bonifacio Campus Margin', 'Brgy. District 12 (Poblacion)', 'Institutional / Campus Greening', 'loam', 11.0068, 124.6069, 455, 195, 120, 72, 84, 'High (Campus Shade)', 750, FALSE),
  ('p2', 'Brgy. Cogon Arterial Strip', 'Brgy. Cogon', 'Commercial & Highway Corridor', 'sandy', 11.0176, 124.6031, 295, 142, 130, 70, 90, 'High (Runoff & Dust)', 950, FALSE),
  ('p3', 'Anilao Riverbank Riparian Buffer', 'Brgy. San Pablo / Anilao', 'Riparian Floodplain Corridor', 'clay', 11.0124, 124.6145, 615, 255, 120, 85, 56, 'Critical (Flood & Erosion)', 880, FALSE),
  ('p4', 'Brgy. Linao Compacted Fill Fringe', 'Brgy. Linao', 'Post-Construction Brownfield', 'rocky', 11.0167, 124.5915, 150, 242, 125, 74, 79, 'Moderate', 1100, FALSE),
  ('p5', 'Ormoc Plaza & Real St. Corridor', 'Brgy. District 4 (City Proper)', 'Urban Civic & Pedestrian Core', 'loam', 11.0046, 124.6082, 410, 398, 140, 74, 92, 'High (Urban Heat Island)', 650, FALSE),
  ('p6', 'Brgy. Alegria Elementary Perimeter', 'Brgy. Alegria', 'Institutional / Schoolyard', 'clay', 11.0052, 124.6040, 230, 350, 120, 78, 72, 'High (Student Heat Protection)', 520, FALSE),
  ('p7', 'Brgy. Tambulilid Coastal Verge', 'Brgy. Tambulilid', 'Ormoc Bay Littoral Buffer', 'sandy', 11.0233, 124.5840, 40, 136, 125, 74, 76, 'Critical (Coastal Windbreak)', 680, FALSE),
  ('p8', 'Brgy. Valencia Retention Belt', 'Brgy. Valencia', 'Agro-Industrial Retention Zone', 'clay', 11.1068, 124.5770, 205, 34, 130, 72, 64, 'Critical (Watershed Retention)', 850, FALSE),
  ('p9', 'Lake Danao / Tongonan Ridge', 'Brgy. Tongonan', 'Headwater Watershed Sanctuary', 'loam', 11.0840, 124.6580, 685, 75, 140, 80, 42, 'Critical (Headwater Recharge)', 1200, FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.species (id, name, scientific_name, soils, mature_height, canopy_spread, carbon_per_year, stormwater_gal_per_year, drought_tolerance, wildlife_value, category, description, best_for)
VALUES
  ('narra', 'Narra', 'Pterocarpus indicus', '["loam","clay"]'::jsonb, '20 - 30 m', '12 - 18 m', 28.5, 2400, 'High', 'High (nectar source for native stingless bees and birds)', 'Philippine National Hardwood', 'Iconic nitrogen-fixing native hardwood with golden yellow blooms and wide typhoon-resilient shade canopy.', 'Ormoc civic plazas, WLC campus perimeters, urban heat corridors'),
  ('molave', 'Molave', 'Vitex parviflora', '["rocky","sandy"]'::jsonb, '15 - 25 m', '10 - 14 m', 24.0, 1650, 'Exceptional', 'High (purple flowers attract native butterflies and sunbirds)', 'Drought-Hardy Native Hardwood', 'Extremely durable indigenous tree capable of anchoring roots in rocky limestone and compacted urban fill.', 'Quarry fringes, Brgy. Linao slopes, dry road medians'),
  ('talisay', 'Talisay', 'Terminalia catappa', '["sandy","loam"]'::jsonb, '15 - 25 m', '12 - 16 m', 25.2, 2100, 'Very High', 'High (seed kernels & dense horizontal roosting branches)', 'Coastal Shade Tree', 'Salt-spray tolerant coastal tree with tiered horizontal shade branches ideal for Ormoc Bay barangays.', 'Brgy. Tambulilid bayfront, sandy verges, coastal parks'),
  ('banaba', 'Banaba', 'Lagerstroemia speciosa', '["clay","loam"]'::jsonb, '10 - 18 m', '8 - 12 m', 19.4, 1850, 'Medium - High', 'Exceptional (vibrant violet blossoms support pollinators)', 'Riparian Flowering Hardwood', 'Hardy native lowland species thriving in moist clay and periodic flooding while stabilizing riverbanks.', 'Anilao Riverbank buffers, schoolyards, rain gardens'),
  ('dao', 'Dao', 'Dracontomelon dao', '["loam","clay"]'::jsonb, '25 - 35 m', '14 - 20 m', 32.4, 2950, 'Medium', 'Superlative (fruits sustain hornbills, fruit bats, and birds)', 'Emergent Rainforest Canopy', 'Towering Philippine rainforest tree with massive buttress roots for deep watershed anchoring.', 'Lake Danao / Tongonan headwaters, riparian buffers'),
  ('yakal', 'Yakal', 'Shorea astylosa', '["loam","clay"]'::jsonb, '25 - 40 m', '12 - 18 m', 34.0, 3100, 'Medium', 'High (climax dipterocarp habitat keystone)', 'Critically Endangered Dipterocarp', 'Premier native Leyte dipterocarp championed by regional rainforestation programs for long-term carbon sinks.', 'Watershed restoration ridges, WLC sanctuary zones'),
  ('bagalunga', 'Bagalunga', 'Melia dubia', '["rocky","sandy","loam"]'::jsonb, '15 - 22 m', '8 - 12 m', 23.8, 1720, 'High', 'Medium - High (rapid early canopy cover)', 'Fast-Growing Pioneer Native', 'Rapid-establishment indigenous pioneer tree that shades out invasive cogon grass within 18 months.', 'Degraded open lots, Brgy. Valencia agro-belts'),
  ('agoho', 'Agoho', 'Casuarina equisetifolia', '["sandy","rocky"]'::jsonb, '15 - 28 m', '6 - 10 m', 21.5, 1450, 'Exceptional', 'High (coastal windbreak & nesting shelter)', 'Coastal Windbreak Pioneer', 'Salt- and typhoon-wind resistant nitrogen-fixing tree with needle-like branchlets that dissipate storm gusts.', 'Brgy. Tambulilid & Ormoc Bay windbreak strips'),
  ('bitaog', 'Bitaog', 'Calophyllum inophyllum', '["sandy","clay"]'::jsonb, '12 - 20 m', '10 - 15 m', 22.8, 1900, 'Very High', 'High (fragrant white blooms and dense evergreen foliage)', 'Littoral Evergreen Hardwood', 'Resilient coastal hardwood adapted to brackish winds, sandy shores, and heavy lowland clay.', 'Coastal parks, Brgy. Cogon & Tambulilid buffers'),
  ('kamagong', 'Kamagong', 'Diospyros blancoi', '["loam","clay"]'::jsonb, '15 - 25 m', '10 - 14 m', 27.6, 2250, 'Medium - High', 'Very High (velvety mabolo fruit sustains native wildlife)', 'Heritage Fruit & Timber Tree', 'Dense-wooded Philippine native prized for storm resistance, compact deep shade, and ecological mast.', 'Schoolyards, civic parks, WLC arboretum zones'),
  ('ilang-ilang', 'Ilang-Ilang', 'Cananga odorata', '["loam","sandy"]'::jsonb, '12 - 20 m', '8 - 12 m', 18.6, 1520, 'Medium', 'Exceptional (fragrant flowers attract nocturnal pollinators)', 'Aromatic Understory Tree', 'Fast-growing Philippine native producing aromatic blossoms that enrich community greenways.', 'Street medians, community pocket parks, campuses'),
  ('bakauan', 'Bakauan Lalake', 'Rhizophora apiculata', '["clay","sandy"]'::jsonb, '8 - 15 m', '5 - 8 m', 29.8, 3400, 'High (Tidal Saline)', 'Superlative (nursery habitat for Ormoc Bay marine life)', 'Coastal Mangrove Keystone', 'Interlocking prop-root mangrove vital for storm-surge attenuation and coastal silt filtration along Ormoc Bay.', 'Ormoc Bay tidal estuaries, Tambulilid wetlands')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.proposals (id, parcel_id, name, barangay, size, notes, submitted_by, submitted_at, status, selected_species, volunteer_hours, lat, lng, viability_score, reviewer_notes, reviewed_at, reviewed_by, review_conditions)
VALUES
  ('s1', 'p5', 'Ormoc Plaza & Real St. Pollinator Canopy', 'Brgy. District 4 (City Proper)', 640, 'High-density pedestrian corridor near Ormoc City Plaza and WLC experiencing intense afternoon asphalt radiant heat. Community requests shade and typhoon-resilient native canopy.', 'WLC NSTP-CWTS & Ormoc Civic Green Coalition', '2026-10-14', 'approved', '["Narra","Banaba"]'::jsonb, 48, 11.0046, 124.6082, 93, 'Approved under CENRO Ormoc Urban Greening Cycle 2026. Native Narra and Banaba approved for urban heat mitigation and storm wind tolerance.', '2026-10-18', 'Engr. Mateo Villanueva, CENRO Ormoc Forester', 'Install root-deflecting barriers 1.0m from Real St. drainage canal.'),
  ('s2', 'p6', 'Alegria Elementary Shade & Cooling Belt', 'Brgy. Alegria', 420, 'School playground perimeter lacks midday shade cover for pupils. High priority for child heat-stress mitigation and stormwater infiltration during typhoon season.', 'Brgy. Alegria PTA & WLC EcoVolunteers', '2026-10-22', 'pending', '["Banaba","Kamagong"]'::jsonb, 36, 11.0052, 124.6040, 72, '', NULL, NULL, ''),
  ('s3', 'p4', 'Linao Compacted Fill Rehabilitation', 'Brgy. Linao', 900, 'Post-construction fill lot along Brgy. Linao fringe with severe soil compaction and airborne dust impacting nearby residences.', 'Ormoc Watershed Watch NGO', '2026-10-08', 'rejected', '["Molave","Bagalunga"]'::jsonb, 64, 11.0167, 124.5915, 55, 'Declined pending site prep: Penetrometer compaction exceeds 350 PSI due to construction rubble. Subsoil ripping and organic compost amendment required before seedling dispatch.', '2026-10-12', 'CENRO Ormoc Geotechnical & Forestry Unit', 'Resubmit after mechanical subsoil aeration and pH/compaction verification.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.planting_events (id, proposal_id, title, barangay, event_date, meeting_point, max_volunteers, qr_token, tools_summary, status)
VALUES
  ('ev1', 's1', 'Ormoc Plaza & Real St. NSTP Planting Drive', 'Brgy. District 4 (City Proper)', '2026-12-05', 'Ormoc City Plaza Rotonda (Front of WLC Gate 1)', 45, 'ROOTS-ORMOC-EV1-2026', '18 Augers/Spades, 24 Native Saplings (Narra & Banaba), 12 Organic Mulch Sacks, 10 Watering Cans', 'scheduled')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.volunteer_attendance (id, event_id, volunteer_name, organization, student_id, hours_credited, check_in_method, qr_code_payload)
VALUES
  ('att1', 'ev1', 'Pilapil, Von Pierre P.', 'WLC BSIT 4A / NSTP-CWTS', '21-WLC-IT0418', 4.0, 'qr_scan', 'ROOTS-ORMOC-EV1-2026|21-WLC-IT0418'),
  ('att2', 'ev1', 'Matuguina, Cyles Todd', 'WLC BSIT 4A / NSTP-CWTS', '21-WLC-IT0429', 4.0, 'qr_scan', 'ROOTS-ORMOC-EV1-2026|21-WLC-IT0429'),
  ('att3', 'ev1', 'Reyes, Clarisse M.', 'CENRO Ormoc Youth Corps', 'CENRO-Y-019', 4.0, 'qr_scan', 'ROOTS-ORMOC-EV1-2026|CENRO-Y-019')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.drone_surveys (id, proposal_id, survey_date, drone_model, pilot_name, altitude_m, saplings_planted, saplings_surviving, survival_rate_pct, canopy_coverage_pct, ndvi_health_index, estimated_carbon_kg, notes)
VALUES
  ('ds1', 's1', '2026-11-15', 'DJI Mini 3 Pro (4K Orthomosaic)', 'WLC-CENRO Aerial Survey Team', 42, 24, 22, 91.67, 28.40, 0.76, 492.80, 'Baseline Month-1 orthomosaic scan over Real St. & Ormoc Plaza corridor. 22/24 Narra & Banaba saplings exhibit vigorous crown flush; 2 seedlings near drainage curb flagged for supplemental watering.')
ON CONFLICT (id) DO NOTHING;
