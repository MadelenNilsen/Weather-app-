import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './weather.html',
  styleUrl: './weather.css',
})
export class Weather {
  city: string = '';
  cities: { name: string; temp: number; icon: string; conditions: string }[] = [];
  weather: any = null;

  constructor() {
    const saved = localStorage.getItem('cities');
    if (saved) {
      this.cities = JSON.parse(saved);
    }
  }

  async getWeather() {
    if (!this.city.trim()) return;

    const apiKey = 'NXZ9G4Z6YMHQDSBSJL8Y3WQKN';
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${this.city}?unitGroup=metric&key=${apiKey}&contentType=json`;

    const response = await fetch(url);

    if (!response.ok) {
      this.weather = null;
      return;
    }

    this.weather = await response.json();



// SUPER STRICT VALIDATION
const typed = this.city.trim().toLowerCase();

// Use resolvedAddress (more accurate)
let returned = "";

// Some VisualCrossing results put city in address
if (this.weather.address) {
  returned = this.weather.address.toLowerCase();
}

// Some put it in resolvedAddress
if (this.weather.resolvedAddress) {
  returned = this.weather.resolvedAddress.toLowerCase();
}

// Extract only text before comma
const returnedCity = returned.split(',')[0].trim();

// Require EXACT match
if (typed !== returnedCity) {
  alert("City not found. Please check spelling.");
  this.weather = null;
  return;
}

    localStorage.setItem('lastCity', this.city);
  }

  addCityToList(cityData: { name: string; temp: number; icon: string; conditions: string }) {
    if (!this.cities.some((c) => c.name === cityData.name)) {
      this.cities.unshift(cityData);
      localStorage.setItem('cities', JSON.stringify(this.cities));
    }
  }

  loadCity(name: string) {
    this.city = name;
    this.getWeather();
  }

  getWeatherIcon(condition: string) {
    condition = condition.toLowerCase();

    if (condition.includes('sun') || condition.includes('clear')) {
      return 'bi-sun-fill';
    }
    if (condition.includes('cloud')) {
      return 'bi-cloud-fill';
    }
    if (condition.includes('rain')) {
      return 'bi-cloud-rain-fill';
    }
    if (condition.includes('snow')) {
      return 'bi-snow';
    }
    if (condition.includes('fog') || condition.includes('mist')) {
      return 'bi-cloud-fog-fill';
    }
    if (condition.includes('storm') || condition.includes('thunder')) {
      return 'bi-cloud-lightning-rain-fill';
    }

    // default icon
    return 'bi-cloud-fill';
  }

  deleteCity(name: string) {
    this.cities = this.cities.filter((c) => c.name !== name);
    localStorage.setItem('cities', JSON.stringify(this.cities));
  }
}
