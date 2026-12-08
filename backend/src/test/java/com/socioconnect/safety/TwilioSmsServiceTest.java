package com.socioconnect.safety;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TwilioSmsServiceTest {

    @Test
    void isConfiguredRequiresAllCredentials() {
        assertFalse(new TwilioSmsService(" ", "token", "+10000000000").isConfigured());
        assertFalse(new TwilioSmsService("AC123", " ", "+10000000000").isConfigured());
        assertFalse(new TwilioSmsService("AC123", "token", " ").isConfigured());
        assertTrue(new TwilioSmsService("AC123", "token", "+10000000000").isConfigured());
    }

    @Test
    void sendSmsRequiresConfiguration() {
        TwilioSmsService service = new TwilioSmsService("", "", "");

        assertThrows(IllegalStateException.class,
                () -> service.sendSms("+919876543210", "test"));
    }

    @Test
    void sendSmsRejectsPhoneWithoutCountryCodeBeforeHttp() {
        TwilioSmsService service = new TwilioSmsService("AC123", "token", "+10000000000");

        assertThrows(IllegalArgumentException.class,
                () -> service.sendSms("9876543210", "test"));
        assertThrows(IllegalArgumentException.class,
                () -> service.sendSms("+019876543210", "test"));
    }
}
