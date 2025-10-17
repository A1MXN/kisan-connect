// Kisan Connect Map Integration
class KisanMap {
    constructor() {
        this.map = null;
        this.markers = [];
        this.userLocation = null;
        this.init();
    }

    init() {
        console.log("Initializing Kisan Map...");
        this.initOpenStreetMap();
    }

    initOpenStreetMap() {
        this.map = L.map('map').setView([20.5937, 78.9629], 5);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(this.map);

        this.addSampleFarmers();
        this.getUserLocation();
    }

    addSampleFarmers() {
        const farmers = [
            {
                id: 1,
                name: "Raj Kumar",
                farm: "Green Valley Farms",
                location: [28.6139, 77.2090],
                products: ["Tomatoes", "Potatoes"],
                rating: 4.5
            },
            {
                id: 2,
                name: "Suresh Patel",
                farm: "Happy Farms", 
                location: [18.5204, 73.8567],
                products: ["Wheat", "Rice"],
                rating: 4.2
            },
            {
                id: 3,
                name: "Priya Singh",
                farm: "Organic Paradise",
                location: [12.9716, 77.5946],
                products: ["Organic Vegetables", "Herbs"],
                rating: 4.8
            },
            {
                id: 4,
                name: "Mohan Patel",
                farm: "Dairy Delight Farms",
                location: [22.3039, 70.8022],
                products: ["Milk", "Curd"],
                rating: 4.6
            },
            {
                id: 5, 
                name: "Sunil Rawat",
                farm: "Sweet Bee Farms",
                location: [30.3165, 78.0322],
                products: ["Honey", "Bee Pollen"],
                rating: 4.7
            }
        ];

        farmers.forEach(farmer => {
            this.addFarmerMarker(farmer);
        });
    }

    addFarmerMarker(farmer) {
        const farmerIcon = L.divIcon({
            className: 'farmer-marker',
            html: `
                <div class="map-marker">
                    <div class="marker-icon">🌾</div>
                    <div class="marker-rating">${farmer.rating}★</div>
                </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 40]
        });

        const marker = L.marker(farmer.location, { icon: farmerIcon })
            .addTo(this.map)
            .bindPopup(`
                <div class="farmer-popup">
                    <h3>${farmer.farm}</h3>
                    <p><strong>Farmer:</strong> ${farmer.name}</p>
                    <p><strong>Products:</strong> ${farmer.products.join(', ')}</p>
                    <p><strong>Rating:</strong> ${farmer.rating} ★</p>
                    <button onclick="kisanMap.viewFarmer(${farmer.id})" class="btn-small btn-primary">
                        View Products
                    </button>
                </div>
            `);

        this.markers.push(marker);
    }

    getUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = [
                        position.coords.latitude,
                        position.coords.longitude
                    ];
                    this.addUserLocationMarker();
                },
                (error) => {
                    console.log("Geolocation error:", error);
                }
            );
        }
    }

    addUserLocationMarker() {
        if (this.userLocation) {
            const userIcon = L.divIcon({
                className: 'user-marker',
                html: '<div class="user-location">📍 You</div>',
                iconSize: [30, 30],
                iconAnchor: [15, 30]
            });

            L.marker(this.userLocation, { icon: userIcon })
                .addTo(this.map)
                .bindPopup('Your current location')
                .openPopup();

            this.map.setView(this.userLocation, 10);
        }
    }

    viewFarmer(farmerId) {
        alert(`Viewing farmer ${farmerId} - This would show their products in real app`);
    }

    searchFarmersNearby(radiusKm = 50) {
        if (this.userLocation) {
            this.clearMarkers();
            this.addSampleFarmers();
            this.map.setView(this.userLocation, 10);
            alert(`Showing farmers within ${radiusKm}km of your location`);
        } else {
            alert("Please allow location access to find nearby farmers");
        }
    }

    clearMarkers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }

    filterByProduct(productType) {
        this.clearMarkers();
        this.addSampleFarmers();
        alert(`Showing farmers with ${productType}`);
    }
}

// Initialize map when page loads
document.addEventListener('DOMContentLoaded', function() {
    window.kisanMap = new KisanMap();
});