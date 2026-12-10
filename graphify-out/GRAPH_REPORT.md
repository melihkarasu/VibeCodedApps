# Graph Report - vibe-coded-apps  (2026-11-18)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1541 nodes · 2663 edges · 150 communities (91 shown, 59 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6fdeb216`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sudoku/app.js
- kvkk-gdpr-scanner.js
- kvkk-gdpr-scanner/app.js
- seslikitap/app.js
- lezzet/app.js
- deprem/app.js
- kultur/app.js
- kutuphane/app.js
- eczane/app.js
- cache.js
- doviz/app.js
- sanat/app.js
- muzik/app.js
- web-security-scanner/app.js
- utils.js
- qr/app.js
- tatil/app.js
- dizi/app.js
- ref_crypto
- egzersiz/app.js
- tarim/app.js
- doga/app.js
- environment
- dns/app.js
- klinik/app.js
- siir/app.js
- yazar/app.js
- donusturucu/app.js
- molekul/app.js
- akademik/app.js
- gorsel/app.js
- sizinti/app.js
- express
- oyun/app.js
- github/app.js
- renk/app.js
- refah/app.js
- bisiklet/app.js
- karbon/app.js
- vibe-supabase-kong
- scripts
- akor/app.js
- dso/app.js
- barkod/app.js
- vibe-supabase-rest
- vibe-supabase-db
- web/package.json
- vibe-runtime.js
- vibe-web
- vibe-supabase-auth
- services
- evcil/app.js
- gida/app.js
- unesco/app.js
- api/sayilar.js
- atlas/app.js
- radyo/app.js
- core.js
- api/kutuphane.js
- services
- vibe-nginx
- httpstatus/app.js
- nobel/app.js
- api/akademik.js
- favorites.js
- api/ilac.js
- api/seslikitap.js
- deniz/app.js
- kripto/app.js
- api/admin.js
- arena.js
- api/bisiklet.js
- api/deniz.js
- gitar.js
- api/oyun.js
- security.js
- user-data.js
- api/yazar.js
- ilac/app.js
- iss/app.js
- api/dns.js
- api/doga.js
- food.js
- api/kripto.js
- api/molekul.js
- openaq.js
- api/siir.js
- api/speedrun.js
- api/unesco.js
- healthcheck
- havakalite/app.js
- ipgeo/app.js
- oyunlib/app.js
- sayilar/app.js
- vitrin.js

## God Nodes (most connected - your core abstractions)
1. `express` - 48 edges
2. `isPrivateAddress()` - 34 edges
3. `getCachedJson()` - 25 edges
4. `environment` - 21 edges
5. `startNewGameWithId()` - 17 edges
6. `startSecurityScan()` - 15 edges
7. `setupDomEvents()` - 13 edges
8. `showToast()` - 13 edges
9. `fetchQuakes()` - 13 edges
10. `inputNumber()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `express@^4.21.2` --declares--> `express`  [EXTRACTED]
  web/package.json → web/package.json  _Bridges community 32 → community 46_

## Import Cycles
- None detected.

## Communities (150 total, 59 thin omitted)

### Community 0 - "sudoku/app.js"
Cohesion: 0.08
Nodes (66): actionErase(), actionHint(), actionRedo(), actionToggleNotes(), actionUndo(), calculateCurrentScore(), checkLobbyUnfinishedGame(), checkVictory() (+58 more)

### Community 1 - "kvkk-gdpr-scanner.js"
Cohesion: 0.05
Nodes (32): express, fs, path, router, CACHE_DIR, CITY_COORDINATES, express, fs (+24 more)

### Community 2 - "kvkk-gdpr-scanner/app.js"
Cohesion: 0.10
Nodes (38): analyzeProjectFiles(), AUDIT_DOMAINS, callLLMWithConfig(), clearAIConfig(), closeAIConfigModal(), downloadBlob(), escapeHtml(), evaluateAndRenderFindings() (+30 more)

### Community 3 - "seslikitap/app.js"
Cohesion: 0.11
Nodes (36): currentBooks, escapeHtml(), formatCreator(), formatDuration(), formatTime(), getSavedProgress(), libraryCache, loadAudiobooks() (+28 more)

### Community 4 - "lezzet/app.js"
Cohesion: 0.14
Nodes (34): activeIngredients, addCustomIngredient(), clearAllSavedRecipes(), clearSelectedIngredients(), executeSearch(), fetchByArea(), fetchByCategory(), fetchByIngredient() (+26 more)

### Community 5 - "deprem/app.js"
Cohesion: 0.15
Nodes (31): applyClientSearch(), applyWatchedRegion(), buildUsgsQueryUrl(), clampNumber(), clearWatchedRegions(), escapeHtml(), fetchKandilliQuakes(), fetchQuakes() (+23 more)

### Community 6 - "kultur/app.js"
Cohesion: 0.14
Nodes (31): ACHIEVEMENTS_DEF, clearMatchHistory(), copyRoomLink(), createDuelRoom(), currentQuestions, fallbackExecCopy(), finishGame(), getPlayerAvatar() (+23 more)

### Community 7 - "kutuphane/app.js"
Cohesion: 0.11
Nodes (28): addToShelf(), changeSpeechLanguage(), CLASSIC_BOOKS, clearSearchInput(), clearShelf(), closeReader(), closeSearchResults(), currentBookParagraphs (+20 more)

### Community 8 - "eczane/app.js"
Cohesion: 0.13
Nodes (28): allCities, allPharmacies, applyDetectedLocation(), calculateDistanceMeters(), CITY_CENTERS, currentDistricts, currentUserLocation, DEFAULT_LOCATION (+20 more)

### Community 9 - "cache.js"
Cohesion: 0.08
Nodes (26): checkAndRunDailyPurge(), fs, getCachedJson(), path, purgeExpiredCacheFiles(), DSO_COUNTRIES, dsoCache, express (+18 more)

### Community 10 - "doviz/app.js"
Cohesion: 0.14
Nodes (29): calculateConversion(), clearAllFavorites(), copyRateToClipboard(), CURRENCIES, fallbackExecCopy(), fetchEcbRates(), fetchTcmbRates(), getFavorites() (+21 more)

### Community 11 - "sanat/app.js"
Cohesion: 0.16
Nodes (25): changeZoom(), clearAllSavedArt(), currentArtworks, doPan(), fetchArtworks(), getAuthHeader(), getSavedArt(), handleWheel() (+17 more)

### Community 12 - "muzik/app.js"
Cohesion: 0.14
Nodes (23): clearAllSavedSongs(), copyLyrics(), currentResults, fallbackExecCopy(), getAuthHeader(), loadPlaylistFromDb(), openLyricsModal(), persistPlaylistToDb() (+15 more)

### Community 13 - "web-security-scanner/app.js"
Cohesion: 0.14
Nodes (25): calculateFinalGrade(), copyToClipboard(), downloadFile(), escapeAttr(), escapeHtml(), evaluateHeaders(), exportMarkdownReport(), fallbackCopy() (+17 more)

### Community 14 - "utils.js"
Cohesion: 0.09
Nodes (23): carbonCache, crypto, express, https, router, exerciseCache, EXERCISES_DATABASE, express (+15 more)

### Community 15 - "qr/app.js"
Cohesion: 0.18
Nodes (26): applyPreset(), buildQROptions(), clearAllSavedQrs(), copyToClipboard(), deleteSavedQR(), downloadQR(), getAuthHeader(), getPayloadData() (+18 more)

### Community 16 - "tatil/app.js"
Cohesion: 0.13
Nodes (25): allAvailableCountries, COUNTRY_FLAGS, currentYear, DAY_NAMES_SHORT, exportICS(), getAvailableYears(), HOLIDAY_TR_MAP, holidaysCache (+17 more)

### Community 17 - "dizi/app.js"
Cohesion: 0.19
Nodes (25): addByImdbUrl(), addSearchResultByRenderedIdx(), addSearchResultToWatchlist(), clearSearchResults(), closeTrackerModal(), filterWatchlist(), loadWatchlist(), markCurrentSeasonWatched() (+17 more)

### Community 18 - "ref_crypto"
Cohesion: 0.09
Nodes (19): crypto, express, https, router, crypto, express, githubCache, https (+11 more)

### Community 19 - "egzersiz/app.js"
Cohesion: 0.16
Nodes (21): addToRoutine(), allExercises, allMuscles, clearRoutine(), escapeHtml(), exportRoutine(), filterByEquipment(), loadExercises() (+13 more)

### Community 20 - "tarim/app.js"
Cohesion: 0.17
Nodes (22): AGRO_BASINS, clearSavedFields(), CROP_THRESHOLDS, executeLiveGeocoding(), fetchAgroForecast(), getGPSLocation(), getSavedFields(), handleSearchFocus() (+14 more)

### Community 21 - "doga/app.js"
Cohesion: 0.16
Nodes (19): clearSavedNature(), currentRecordings, executeBirdSearch(), FEATURED_BIRDS, fetchBirdSounds(), getNatureShelf(), handleQuizAnswer(), playBirdSound() (+11 more)

### Community 22 - "environment"
Cohesion: 0.10
Nodes (21): API_EXTERNAL_URL, GOTRUE_API_HOST, GOTRUE_API_PORT, GOTRUE_DB_DATABASE_URL, GOTRUE_DB_DRIVER, GOTRUE_DISABLE_SIGNUP, GOTRUE_EXTERNAL_GITHUB_CLIENT_ID, GOTRUE_EXTERNAL_GITHUB_ENABLED (+13 more)

### Community 23 - "dns/app.js"
Cohesion: 0.17
Nodes (20): clearRecentLookups(), copyRecordData(), copyRecordDataByIndex(), executeDnsLookup(), fallbackExecCopy(), fetchDohRecord(), getRecentLookups(), GLOBAL_RESOLVERS (+12 more)

### Community 24 - "klinik/app.js"
Cohesion: 0.20
Nodes (18): allStudies, clearFollowedStudies(), escapeHtml(), filterByPhase(), followedStudies, getPhaseBadgeInfo(), getStatusPillInfo(), loadFollowedFromStorage() (+10 more)

### Community 25 - "siir/app.js"
Cohesion: 0.20
Nodes (20): clearMyAnthology(), copyPoemText(), currentAuthorPoems, escapeHtml(), fallbackExecCopy(), getAuthHeader(), loadAnthologyFromDb(), loadRandomPoem() (+12 more)

### Community 26 - "yazar/app.js"
Cohesion: 0.25
Nodes (20): cleanVal(), exportAuthorAllCitations(), exportAuthorWorksCsv(), findCitedAuthorWorkTitle(), getTopAuthorWorkIds(), init(), loadAuthorCombinedCitations(), loadAuthorWorks() (+12 more)

### Community 27 - "donusturucu/app.js"
Cohesion: 0.16
Nodes (13): applyConvProfile(), clearConvProfiles(), escapeHtml(), loadConvProfiles(), loadSampleDataInput(), onDataFileUploaded(), parseCsv(), renderConvProfiles() (+5 more)

### Community 28 - "molekul/app.js"
Cohesion: 0.21
Nodes (17): applyCurrentStyle(), clearSavedMolecules(), currentMolInfo, getSavedMolecules(), init3DmolViewer(), loadMolecule(), loadPresetMolecule(), removeMolecule() (+9 more)

### Community 29 - "akademik/app.js"
Cohesion: 0.25
Nodes (18): cleanFilterToken(), exportAllCitingWorks(), formatCitation(), init(), loadCitingBreakdownCounts(), loadCitingWorksForDialog(), normalizeOpenAlexWork(), openWorkDialog() (+10 more)

### Community 30 - "gorsel/app.js"
Cohesion: 0.21
Nodes (18): applySavedPreset(), clearSavedPresets(), downloadCroppedImage(), drawSceneToCanvas(), escapeHtml(), fetchCropDenCatalog(), loadSampleCanvasImage(), loadSavedPresets() (+10 more)

### Community 31 - "sizinti/app.js"
Cohesion: 0.18
Nodes (14): analyzePasswordStrengthOnly(), checkPwnedPassword(), copyGeneratedPassword(), fallbackExecCopy(), formatCrackTime(), pureJsSha1(), renderBreachResult(), resetMetrics() (+6 more)

### Community 32 - "express"
Cohesion: 0.11
Nodes (11): express, express, router, express, express, gameLibCache, router, router (+3 more)

### Community 33 - "oyun/app.js"
Cohesion: 0.25
Nodes (17): clearWishlist(), currentDealsList, fetchDiscountDeals(), fetchFreeGames(), getWishlist(), removeFromWishlist(), renderDiscountDeals(), renderFreeGames() (+9 more)

### Community 34 - "github/app.js"
Cohesion: 0.21
Nodes (16): copySnippet(), fallbackExecCopy(), generateSvgCardPreview(), LANG_COLORS, quickAnalyze(), renderLanguageBreakdown(), renderStarredRepos(), renderTopRepos() (+8 more)

### Community 35 - "renk/app.js"
Cohesion: 0.20
Nodes (14): currentColors, fallbackExecCopy(), generatePalette(), getLuminance(), hexToRgb(), onColorPickerChange(), onHexTextChange(), randomColor() (+6 more)

### Community 36 - "refah/app.js"
Cohesion: 0.22
Nodes (15): COUNTRY_META, currentRawData, exportDataCSV(), INDICATORS, loadIndicatorData(), renderChart(), renderDashboard(), renderSelectedTags() (+7 more)

### Community 37 - "bisiklet/app.js"
Cohesion: 0.22
Nodes (13): allNetworks, centerOnSelectedStation(), currentStations, filterStationList(), loadNetworks(), loadNetworkStations(), onNetworkChange(), renderMapMarkers() (+5 more)

### Community 38 - "karbon/app.js"
Cohesion: 0.26
Nodes (14): clearRecentScans(), copyBadgeSnippet(), fallbackExecCopy(), generateBadgePreview(), getRecentScans(), quickAnalyze(), renderRecentScans(), renderResults() (+6 more)

### Community 39 - "vibe-supabase-kong"
Cohesion: 0.14
Nodes (14): KONG_DATABASE, KONG_DECLARATIVE_CONFIG, KONG_DNS_ORDER, KONG_NGINX_PROXY_PROXY_BUFFER_SIZE, KONG_NGINX_PROXY_PROXY_BUFFERS, KONG_PLUGINS, vibe-supabase-kong, container_name (+6 more)

### Community 40 - "scripts"
Cohesion: 0.15
Nodes (12): description, name, private, scripts, export:standalone, publish, sync:skills, sync:skills:check (+4 more)

### Community 41 - "akor/app.js"
Cohesion: 0.24
Nodes (11): chordLibrary, displayChordDiagram(), initChordStudio(), loadSong(), onSongSelect(), renderChordPills(), renderSongLyrics(), SCALE (+3 more)

### Community 42 - "dso/app.js"
Cohesion: 0.26
Nodes (11): allCountriesList, escapeHtml(), loadCountries(), loadHealthData(), onCompareCountryChange(), onPrimaryCountryChange(), populateCountryDropdowns(), renderChart() (+3 more)

### Community 43 - "barkod/app.js"
Cohesion: 0.32
Nodes (11): applySavedBarcode(), buildBarcodeServiceUrl(), clearSavedBarcodes(), downloadBarcodeSvg(), escapeHtml(), generateBarcode(), injectUnicodeLabelIntoSvg(), loadSavedBarcodes() (+3 more)

### Community 44 - "vibe-supabase-rest"
Cohesion: 0.18
Nodes (11): PGRST_DB_ANON_ROLE, PGRST_DB_SCHEMAS, PGRST_DB_URI, PGRST_JWT_SECRET, vibe-supabase-rest, container_name, environment, expose (+3 more)

### Community 45 - "vibe-supabase-db"
Cohesion: 0.18
Nodes (11): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, vibe-supabase-db, container_name, environment, expose, image (+3 more)

### Community 46 - "web/package.json"
Cohesion: 0.20
Nodes (10): @supabase/supabase-js, dependencies, express@^4.21.2, @supabase/supabase-js@^2.48.1, description, main, name, scripts (+2 more)

### Community 48 - "vibe-web"
Cohesion: 0.20
Nodes (10): context, dockerfile, vibe-web, build, container_name, environment, expose, networks (+2 more)

### Community 49 - "vibe-supabase-auth"
Cohesion: 0.20
Nodes (10): vibe-supabase-db, vibe-supabase-auth, container_name, depends_on, expose, image, networks, restart (+2 more)

### Community 50 - "services"
Cohesion: 0.20
Nodes (9): _format_version, name, paths, strip_path, services, name, routes, url (+1 more)

### Community 51 - "evcil/app.js"
Cohesion: 0.29
Nodes (7): allBreeds, filterBreeds(), filteredBreeds, goToPetPage(), loadBreeds(), renderGrid(), setTemperamentFilter()

### Community 52 - "gida/app.js"
Cohesion: 0.36
Nodes (9): addCustomAllergen(), DEFAULT_ALLERGENS, initAllergenProfile(), quickFood(), renderAllergenPills(), saveAllergens(), searchFood(), toggleAllergen() (+1 more)

### Community 53 - "unesco/app.js"
Cohesion: 0.29
Nodes (7): allSites, filterSites(), loadSites(), markers, quickFilter(), renderGrid(), renderMarkers()

### Community 54 - "api/sayilar.js"
Cohesion: 0.20
Nodes (5): crypto, express, https, NUM_FACTS_MAP, router

### Community 55 - "atlas/app.js"
Cohesion: 0.31
Nodes (6): allCountries, filterCountries(), filteredCountries, goToAtlasPage(), loadAtlas(), renderGrid()

### Community 56 - "radyo/app.js"
Cohesion: 0.36
Nodes (7): audio, currentStations, loadStations(), playStation(), renderStations(), togglePlayPause(), updatePlayerUI()

### Community 57 - "core.js"
Cohesion: 0.36
Nodes (6): clearAuthCookies(), parseJwtPayload(), refreshSession(), renderGuestNav(), renderUserNav(), syncAuthCookies()

### Community 58 - "api/kutuphane.js"
Cohesion: 0.22
Nodes (7): bookSearchCache, bookTextCache, CLASSIC_CATALOG, crypto, express, https, router

### Community 59 - "services"
Cohesion: 0.25
Nodes (7): name, networks, vibe-network, services, driver, volumes, supabase_db_data

### Community 60 - "vibe-nginx"
Cohesion: 0.25
Nodes (8): vibe-nginx, container_name, depends_on, image, networks, ports, restart, volumes

### Community 61 - "httpstatus/app.js"
Cohesion: 0.32
Nodes (4): allStatuses, filterStatusCodes(), loadStatuses(), renderGrid()

### Community 62 - "nobel/app.js"
Cohesion: 0.39
Nodes (7): allPrizes, filteredPrizes, filterNobelPrizes(), loadNobelPrizes(), quickNobel(), renderGrid(), showMoreNobel()

### Community 63 - "api/akademik.js"
Cohesion: 0.29
Nodes (5): express, FALLBACK_WORKS, normalizeOpenAlexWork(), reconstructAbstract(), router

### Community 64 - "favorites.js"
Cohesion: 0.29
Nodes (6): crypto, express, getServiceRoleKey(), https, router, supabaseRequest()

### Community 65 - "api/ilac.js"
Cohesion: 0.25
Nodes (6): drugCache, express, MEDDRA_TR, PRESET_DRUGS, router, TR_DRUG_MAP

### Community 66 - "api/seslikitap.js"
Cohesion: 0.25
Nodes (5): crypto, express, https, librivoxCache, router

### Community 67 - "deniz/app.js"
Cohesion: 0.52
Nodes (6): fetchMarineData(), getCardinalDirection(), onSpotChange(), refreshMarineData(), renderMarineChart(), setSpot()

### Community 68 - "kripto/app.js"
Cohesion: 0.48
Nodes (6): calculateKripto(), loadKripto(), marketData, populateCalculator(), renderMarketTable(), renderTrending()

### Community 69 - "api/admin.js"
Cohesion: 0.38
Nodes (6): adminGuard(), crypto, express, getServiceRoleKey(), router, supabaseRequest()

### Community 70 - "arena.js"
Cohesion: 0.29
Nodes (6): arenaLeaderboard, arenaRooms, crypto, express, https, router

### Community 71 - "api/bisiklet.js"
Cohesion: 0.29
Nodes (6): bikeNetworksCache, bikeStationsCache, crypto, express, https, router

### Community 72 - "api/deniz.js"
Cohesion: 0.29
Nodes (6): crypto, express, https, MARINE_SPOTS, marineCache, router

### Community 73 - "gitar.js"
Cohesion: 0.29
Nodes (6): CHORD_DIAGRAMS, crypto, express, https, POPULAR_SONGS, router

### Community 74 - "api/oyun.js"
Cohesion: 0.29
Nodes (6): crypto, dealsCache, express, freeGamesCache, https, router

### Community 75 - "security.js"
Cohesion: 0.29
Nodes (6): crypto, express, https, pwnedCache, router, scannerHeadersCache

### Community 76 - "user-data.js"
Cohesion: 0.33
Nodes (5): crypto, express, getServiceRoleKey(), router, supabaseRequest()

### Community 78 - "ilac/app.js"
Cohesion: 0.67
Nodes (5): escapeHtml(), loadDrugDetails(), renderDrugDetails(), searchDrug(), selectPresetDrug()

### Community 80 - "api/dns.js"
Cohesion: 0.33
Nodes (5): crypto, dnsCache, express, https, router

### Community 81 - "api/doga.js"
Cohesion: 0.33
Nodes (5): crypto, dogaCache, express, https, router

### Community 82 - "food.js"
Cohesion: 0.33
Nodes (5): crypto, express, foodCache, https, router

### Community 83 - "api/kripto.js"
Cohesion: 0.33
Nodes (5): crypto, express, https, kriptoCache, router

### Community 84 - "api/molekul.js"
Cohesion: 0.33
Nodes (5): crypto, express, https, molekulCache, router

### Community 85 - "openaq.js"
Cohesion: 0.33
Nodes (5): aqiCache, crypto, express, https, router

### Community 86 - "api/siir.js"
Cohesion: 0.33
Nodes (5): crypto, express, https, poetryCache, router

### Community 87 - "api/speedrun.js"
Cohesion: 0.33
Nodes (5): crypto, express, https, router, speedrunCache

### Community 88 - "api/unesco.js"
Cohesion: 0.33
Nodes (5): crypto, express, https, router, unescoCache

### Community 89 - "healthcheck"
Cohesion: 0.40
Nodes (5): interval, retries, test, timeout, healthcheck

### Community 90 - "havakalite/app.js"
Cohesion: 0.70
Nodes (4): getAqiCategory(), loadCity(), renderAqiChart(), searchCity()

### Community 91 - "ipgeo/app.js"
Cohesion: 0.60
Nodes (3): fetchIpInfo(), lookupIp(), lookupSelfIp()

### Community 92 - "oyunlib/app.js"
Cohesion: 0.60
Nodes (4): allGamesList, goToGamePage(), loadGames(), renderGamesGrid()

### Community 93 - "sayilar/app.js"
Cohesion: 0.70
Nodes (4): analyzeNumber(), fetchNumberFact(), randomFact(), setQuickNumber()

## Knowledge Gaps
- **59 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `express` connect `express` to `kvkk-gdpr-scanner.js`, `cache.js`, `utils.js`, `ref_crypto`, `web/package.json`, `api/sayilar.js`, `api/kutuphane.js`, `api/akademik.js`, `favorites.js`, `api/ilac.js`, `api/seslikitap.js`, `api/admin.js`, `arena.js`, `api/bisiklet.js`, `api/deniz.js`, `gitar.js`, `api/oyun.js`, `security.js`, `user-data.js`, `api/yazar.js`, `api/dns.js`, `api/doga.js`, `food.js`, `api/kripto.js`, `api/molekul.js`, `openaq.js`, `api/siir.js`, `api/speedrun.js`, `api/unesco.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `sudoku/app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08439897698209718 - nodes in this community are weakly interconnected._
- **Why does `isPrivateAddress()` connect `utils.js` to `cache.js`, `ref_crypto`, `api/sayilar.js`, `api/kutuphane.js`, `favorites.js`, `api/ilac.js`, `api/seslikitap.js`, `arena.js`, `api/bisiklet.js`, `api/deniz.js`, `gitar.js`, `api/oyun.js`, `security.js`, `api/dns.js`, `api/doga.js`, `food.js`, `api/kripto.js`, `api/molekul.js`, `openaq.js`, `api/siir.js`, `api/speedrun.js`, `api/unesco.js`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **Should `kvkk-gdpr-scanner.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05087881591119334 - nodes in this community are weakly interconnected._
- **Why does `services` connect `services` to `vibe-supabase-kong`, `vibe-supabase-rest`, `vibe-supabase-db`, `vibe-web`, `vibe-supabase-auth`, `vibe-nginx`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **Should `kvkk-gdpr-scanner/app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `seslikitap/app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10810810810810811 - nodes in this community are weakly interconnected._