const express = require('express');
const axios = require('axios');
require('dotenv').config();
const cors = require('cors');

const app = express();
const PORT = 3008;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const NEWS_API_KEY = process.env.NEWS_API_KEY;
const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY;

async function getRandomUser() {
    try {
        const response = await axios.get('https://randomuser.me/api/');
        const user = response.data.results[0];
        
        return {
            firstName: user.name.first,
            lastName: user.name.last,
            gender: user.gender,
            profilePicture: user.picture.large,
            age: user.dob.age,
            dateOfBirth: new Date(user.dob.date).toLocaleDateString(),
            city: user.location.city,
            country: user.location.country,
            fullAddress: `${user.location.street.number} ${user.location.street.name}`,
            email: user.email,
            phone: user.phone,
            countryCode: user.nat
        };
    } catch (error) {
        console.error('Error fetching random user:', error);
        throw error;
    }
}

async function getCountryInfo(countryName) {
    try {
        const response = await axios.get(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`);
        const country = response.data[0];
        
        return {
            name: country.name.common,
            capital: country.capital ? country.capital[0] : 'N/A',
            languages: country.languages ? Object.values(country.languages).join(', ') : 'N/A',
            currency: country.currencies ? Object.values(country.currencies)[0].name : 'N/A',
            currencyCode: country.currencies ? Object.keys(country.currencies)[0] : 'N/A',
            flag: country.flags.png,
            population: country.population ? country.population.toLocaleString() : 'N/A',
            region: country.region || 'N/A'
        };
    } catch (error) {
        console.error('Error fetching country info:', error);
        return {
            name: countryName,
            capital: 'N/A',
            languages: 'N/A',
            currency: 'N/A',
            currencyCode: 'N/A',
            flag: '',
            population: 'N/A',
            region: 'N/A'
        };
    }
}

async function getExchangeRates(currencyCode) {
    try {
        const response = await axios.get(`https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_API_KEY}/latest/${currencyCode}`);
        
        return {
            usd: response.data.conversion_rates.USD || 0,
            kzt: response.data.conversion_rates.KZT || 0,
            lastUpdated: response.data.time_last_update_utc
        };
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        return {
            usd: 0,
            kzt: 0,
            lastUpdated: 'N/A'
        };
    }
}


async function getCountryNews(countryName) {
    try {
        const response = await axios.get('https://newsapi.org/v2/top-headlines', {
            params: {
                country: getCountryCode(countryName),
                apiKey: NEWS_API_KEY,
                pageSize: 5,
                language: 'en'
            }
        });

        if (response.data.articles.length === 0) {
            const searchResponse = await axios.get('https://newsapi.org/v2/everything', {
                params: {
                    q: countryName,
                    apiKey: NEWS_API_KEY,
                    pageSize: 5,
                    language: 'en',
                    sortBy: 'relevancy'
                }
            });
            return searchResponse.data.articles.slice(0, 5);
        }

        return response.data.articles.slice(0, 5);
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}

function getCountryCode(countryName) {
    const countryCodes = {
        'United States': 'us',
        'United Kingdom': 'gb',
        'Canada': 'ca',
        'Australia': 'au',
        'Germany': 'de',
        'France': 'fr',
        'Italy': 'it',
        'Spain': 'es',
        'Japan': 'jp',
        'China': 'cn',
        'India': 'in',
        'Brazil': 'br',
        'Russia': 'ru',
        'Kazakhstan': 'kz'
    };
    
    return countryCodes[countryName] || 'us'; 
}

app.get('/api/user-data', async (req, res) => {
    try {
        const user = await getRandomUser();
        
        const countryInfo = await getCountryInfo(user.country);
        
        let exchangeRates = {};
        if (countryInfo.currencyCode && countryInfo.currencyCode !== 'N/A') {
            exchangeRates = await getExchangeRates(countryInfo.currencyCode);
        }
        
        const news = await getCountryNews(user.country);

        const userData = {
            user,
            country: countryInfo,
            exchangeRates,
            news: news.map(article => ({
                title: article.title,
                description: article.description,
                url: article.url,
                imageUrl: article.urlToImage || 'https://via.placeholder.com/300x200?text=No+Image',
                source: article.source.name,
                publishedAt: new Date(article.publishedAt).toLocaleDateString()
            }))
        };

        res.json(userData);
    } catch (error) {
        console.error('Error in /api/user-data:', error);
        res.status(500).json({ error: 'Failed to fetch user data' });
    }
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('NEWS_API_KEY=your_news_api_key');
    console.log('EXCHANGE_RATE_API_KEY=your_exchange_rate_api_key');
});