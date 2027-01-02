# Tiggy university access

The [UK directory](../public/tiggy-study/universities.mjs) is independent of direct import. It combines [ROR](https://ror.org/) UK education records (CC0) with student links from public university pages. Directories can be incomplete or change. Students sign in on their university site. The link does not grant Tiggy permission to read a course. An unlisted institution can use the document, folder or ZIP importer too.

## Authorised connectors

Each institution must register a confidential application and grant read access. Register the exact callback `https://www.illumed.co.uk/api/tiggy-study/portal` and set `TIGGY_ORIGIN=https://www.illumed.co.uk` in the server deployment. Configure `TIGGY_PORTALS` as a secret JSON array. Example shape only:

```json
[{"id":"example-campus","name":"Example University","type":"canvas","origin":"https://example.instructure.com","clientId":"registered-id","secret":"registered-secret","fileHosts":[]}]
```

Use a unique lowercase slug per registration. The origin must be the institution's HTTPS LMS origin without a trailing slash. Never include passwords or student tokens. Configure exact approved download hosts in fileHosts only for file redirects. Optional scope is a space-separated set of institution-approved scopes. Set pkce to true where required. Do not expose configuration through NEXT_PUBLIC variables. Existing single-campus Canvas keys continue to use /api/tiggy-study/canvas.

- canvas uses [Instructure's OAuth flow](https://github.com/instructure/canvas-lms/blob/master/doc/api/oauth_endpoints.md). Permit listing enrolled courses, course files and reading individual file metadata.
- blackboard uses [Learn three-legged OAuth](https://github.com/blackboard/BBDN-3LO-REST-Swift). Permit reading the user's memberships, content folders and [attachments](https://docs.blackboard.com/docs/blackboard/rest-apis/demo-code/curl-attach-demo). External LTI tools are separate.
- brightspace uses [D2L OAuth](https://github.com/Brightspace/D2L.Security.OAuth2) and the [content API](https://docs.valence.desire2learn.com/res/content.html). Confirm the campus API versions (lpVersion and leVersion) and grant enrollment:own_enrollment:read, content:toc:read and content:file:read.
- moodle requires a root-level installation with the [OAuth server plugin](https://github.com/enovation/moodle-local_oauth2), PKCE and an institution-maintained OAuth-to-web-service token mapping. The plugin alone cannot grant web-service access. Enable read-only core_webservice_get_site_info, core_enrol_get_users_courses, core_course_get_contents and permitted file downloads. Without this bridge use file import.

After deploying, use an authorised test student to check cancellation, sign-in and a permitted document from a real course. Confirm another account cannot reuse that session. Session cookies expire within ten minutes. Course imports are initiated by the student, with a 12 MB limit per document. No scheduled background synchronisation.
