// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
// webkit2gtk is making me rip my hair out, why do i have to be on a arch linux ms surface???

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(target_os = "linux")]
            {
                use tauri::Manager;
                use webkit2gtk::{PermissionRequestExt, SettingsExt, WebViewExt};

                if let Some(window) = app.get_webview_window("main") {
                    window.with_webview(|webview| {
                        let wk_webview = webview.inner();
                        if let Some(settings) = wk_webview.settings() {
                            settings.set_enable_media_stream(true);
                            settings.set_enable_webrtc(true);
                        }
                        wk_webview.connect_permission_request(|_, request| {
                            request.allow();
                            true
                        });
                    })?;
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
