# Instrument Hub — Inventory (Netlify Offline PWA)

Features:
- Quantity tracking
- Units: Pieces, Rolls, Sets, Meters
- Categories
- Borrower tracking and partial quantity borrowing
- Automatic available-stock calculation
- Defective quantity tracking and repair
- **Missing quantity tracking and recovery**
- Missing inventory dashboard count and dedicated Missing page
- Borrow/defective/missing history
- Admin and Viewer roles
- Admin can add/edit/remove and manage inventory
- Viewer can view/search but cannot modify inventory
- Offline browser storage / PWA
- JSON backup import/export

### Login
The login page does not display default credentials.

The demo credentials remain configured in the application for this offline/demo version:
- Admin: `admin` / `Admin123!`
- Viewer: `viewer` / `Viewer123!`

For secure multi-user production use across multiple devices, connect the app to a real backend such as Supabase/Firebase with server-side authentication and database rules.

### Missing inventory
Admins can use **Report Missing** to record a missing quantity. The app moves that quantity out of available stock and records the date/notes. Recovered items can be marked **Recovered**, which returns them to available stock.

### Deploy to Netlify
Upload this folder/ZIP to Netlify or connect it to a Git repository. The included `_redirects` file supports SPA routing.
