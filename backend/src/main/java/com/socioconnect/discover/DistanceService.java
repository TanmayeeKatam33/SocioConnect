package com.socioconnect.discovery;

import org.springframework.stereotype.Service;

@Service
public class DistanceService {

    private static final double EARTH_RADIUS_KM = 6371.0;

    public double calculateDistanceKm(
            double latitude1,
            double longitude1,
            double latitude2,
            double longitude2
    ) {

        double latitudeDistance =
                Math.toRadians(latitude2 - latitude1);

        double longitudeDistance =
                Math.toRadians(longitude2 - longitude1);

        double lat1Radians = Math.toRadians(latitude1);
        double lat2Radians = Math.toRadians(latitude2);

        double a =
                Math.sin(latitudeDistance / 2)
                        * Math.sin(latitudeDistance / 2)
                        +
                        Math.cos(lat1Radians)
                                * Math.cos(lat2Radians)
                                * Math.sin(longitudeDistance / 2)
                                * Math.sin(longitudeDistance / 2);

        double c = 2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
        );

        return EARTH_RADIUS_KM * c;
    }

    public double calculateDistanceScore(double distanceKm) {

        if (distanceKm <= 5) {
            return 30.0;
        }

        if (distanceKm <= 10) {
            return 27.0;
        }

        if (distanceKm <= 25) {
            return 22.0;
        }

        if (distanceKm <= 50) {
            return 15.0;
        }

        if (distanceKm <= 100) {
            return 8.0;
        }

        return 0.0;
    }
}