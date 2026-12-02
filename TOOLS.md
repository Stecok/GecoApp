# Geco MCP tools

| Tool | Token scope | Description |
| --- | --- | --- |
| `log_change` | full | Use this when recording a deployed or planned project change. |
| `update_change` | full | Use this when correcting a recorded deployment date or marking a project change reverted. |
| `list_changes` | read | Use this when reviewing the project change log. |
| `get_impact` | read | Use this when assessing observed GSC results after project changes. |
| `get_shop_checklist` | read | Use this when reviewing the shop checklist from saved crawl evidence. |
| `get_shop_issues` | read | Use this when reviewing saved shop findings by checklist point or page type. |
| `get_locations` | read | Use this when reviewing detected business locations and source variants. |
| `get_location_issues` | read | Use this when reviewing location findings from stored evidence. |
| `create_fix_pack` | read | Use this when exporting repair tasks for the user’s agent. |
| `recheck_fix_pack` | crawl | Use this when verifying repair tasks on the same URL list. |
| `get_fix_pack_status` | read | Use this when reviewing repair verification. |
| `get_fix_pack_tickets` | read | Use this when reading repair tickets from a saved fix pack. |
| `update_fix_pack_stage` | full | Use this when recording handoff or deployment of an existing fix pack. |
| `watchlist_set` | full | Use this when saving catalogue-rule thresholds for a project. |
| `watchlist_get` | read | Use this when reading a project's saved watchlist. |
| `watchlist_check` | read | Use this when comparing distinct issue URL counts with the preceding completed crawl of the same project. |
| `get_current_view` | read | Use this when understanding the view explicitly shared by the user. |
| `get_site_profile` | read | Use this when reading detected platform and site profile. |
| `set_site_profile` | full | Use this when changing project platform or site type. |
| `list_custom_rules` | read | Use this when reviewing a project’s custom rules. |
| `upsert_custom_rule` | full | Use this when creating or updating a project’s custom rule. |
| `delete_custom_rule` | full | Use this when deleting a custom rule from a project. |
| `set_crawl_pace` | crawl | Use this when changing the pace of an active crawl. |
| `geo_summary` | read | Use this when reviewing GEO readiness from a saved audit. |
| `geo_pages` | read | Use this when inspecting saved GEO page signals and rule/template matches. |
| `list_projects` | read | Use this when selecting a stored website project. |
| `get_project` | read | Use this when reading project settings. |
| `create_project` | full | Use this when adding a website project. |
| `update_project` | full | Use this when saving project configuration. |
| `delete_project` | full | Use this when removing a project and its stored crawls. |
| `list_presets` | read | Use this when choosing a crawl preset. |
| `get_preset` | read | Use this when preparing a configuration for a website. |
| `validate_config` | read | Use this when checking settings before saving. |
| `start_crawl` | crawl | Starts a crawl. Accepts the site features (siteFeatures.shop, siteFeatures.locations, siteFeatures.languageVersions); a module without a decision is skipped and the result states which modules were skipped. |
| `pause_crawl` | crawl | Use this when temporarily pausing a crawl. |
| `resume_crawl` | crawl | Use this when continuing a paused or interrupted crawl. |
| `stop_crawl` | crawl | Use this when finishing a partial crawl. |
| `get_crawl_status` | read | Use this when polling crawl progress. |
| `list_crawls` | read | Use this when browsing project audit history. |
| `delete_crawl` | full | Use this when removing stored crawl data. |
| `compare_crawls` | read | Use this when checking what changed between two audits. |
| `get_summary` | read | Use this when understanding overall audit results. |
| `get_scores` | read | Use this when examining category and rule scores. |
| `get_priorities` | read | Use this when planning repairs in importance order. |
| `list_issues` | read | Use this when finding rule-level audit problems. |
| `get_issue_urls` | read | Use this when examining URLs affected by one rule. |
| `query_urls` | read | Use this when filtering stored URLs with nested AND/OR conditions. |
| `list_columns` | read | Use this when discovering filterable explorer fields. |
| `get_url` | read | Use this when investigating one stored URL. |
| `list_templates` | read | Use this when examining page templates. |
| `list_near_duplicates` | read | Use this when finding similar content groups. |
| `get_graph` | read | Use this when inspecting stored internal link relationships. |
| `get_pagerank` | read | Use this when ranking crawled URLs by internal PageRank. |
| `ignore_rule` | full | Use this when excluding a verified exception from scores. |
| `unignore_rule` | full | Use this when restoring a previously ignored rule policy. |
| `list_ignores` | read | Use this when reviewing project exceptions. |
| `export_pdf` | read | Use this when producing an audit document. |
| `export_urls` | read | Use this when exporting an explorer selection. |
| `get_gsc_performance` | read | Use this when analyzing saved Search Console data. |
| `get_gsc_inspection` | read | Use this when reading stored Google index inspections. |
| `get_traffic_issues` | read | Use this when prioritizing problems on URLs with Google traffic. |
| `explain_rule` | read | Use this when understanding an audit finding. |
| `get_url_list` | read | Use this when browsing a project URL list. |
| `import_url_list` | full | Use this when adding URLs to a managed project list. |
| `edit_url_list` | full | Use this when enabling, disabling, labeling or deleting list entries. |
| `export_url_list` | read | Use this when exporting list entries with labels and status. |
