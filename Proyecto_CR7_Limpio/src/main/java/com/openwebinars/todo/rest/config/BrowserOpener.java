package com.openwebinars.todo.rest.config;

import org.springframework.boot.web.context.WebServerInitializedEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.stereotype.Component;

import java.awt.Desktop;
import java.net.URI;

@Component
public class BrowserOpener implements ApplicationListener<WebServerInitializedEvent> {

    @Override
    public void onApplicationEvent(WebServerInitializedEvent event) {
        int port = event.getWebServer().getPort();
        String url = "http://localhost:" + port;

        // Pequeña pausa para asegurar que el servidor está listo
        try {
            Thread.sleep(1000);
            if (Desktop.isDesktopSupported()) {
                Desktop.getDesktop().browse(new URI(url));
                System.out.println("Navegador abierto en: " + url);
            } else {
                System.out.println("No se puede abrir el navegador automáticamente. Abre manualmente: " + url);
            }
        } catch (Exception e) {
            System.out.println("Error al abrir el navegador: " + e.getMessage());
            System.out.println("Abre manualmente: " + url);
        }
    }
}
