const pokedexScreen = document.getElementById('pokedex-screen');
const pokemonSearch = document.getElementById('pokemon-search');
const modalOverlay = document.getElementById('modal-overlay');
const modalCloseBtn = document.getElementById('modal-close');
const modalName = document.getElementById('modal-name');
const modalId = document.getElementById('modal-id');
const modalImage = document.getElementById('modal-image');
const modalTypes = document.getElementById('modal-types');
const modalHeight = document.getElementById('modal-height');
const modalWeight = document.getElementById('modal-weight');
const modalStats = document.getElementById('modal-stats');

const POKEMON_COUNT = 151;
let allPokemon = [];

const fetchAllPokemon = async () => {
    try {
        const listUrl = `https://pokeapi.co/api/v2/pokemon?limit=${POKEMON_COUNT}`;
        const response = await fetch(listUrl);
        const data = await response.json();

        const pokemonPromises = data.results.map(pokemon => {
            return fetch(pokemon.url).then(res => res.json());
        });

        const pokemonData = await Promise.all(pokemonPromises);

        allPokemon = pokemonData;
        displayPokemon(allPokemon);

    } catch (error) {
        console.error("¡Hubo un error al traer los Pokémon!", error);
        pokedexScreen.innerHTML = "<p class='error'>No se pudieron cargar los Pokémon. Intenta de nuevo.</p>";
    }
};

const displayPokemon = (pokemonList) => {
    pokedexScreen.innerHTML = '';

    pokemonList.forEach(pokemon => {
        createPokemonCard(pokemon);
    });
};

const createPokemonCard = (pokemon) => {
    const { id, name, types } = pokemon;

    const formattedId = id.toString().padStart(3, '0');
    const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

    const typesHTML = types.map(typeInfo => {
        const typeName = typeInfo.type.name;
        return `<span class="type ${typeName}">${typeName}</span>`;
    }).join('');

    const card = document.createElement('article');
    card.classList.add('pokemon-card');
    
    card.setAttribute('data-id', id);

    card.innerHTML = `
        <div class="card-image">
            <img src="${spriteUrl}" alt="Imagen de ${name}">
        </div>
        <div class="card-info">
            <span class="card-id">#${formattedId}</span>
            <h2 class="card-name">${name}</h2>
            <div class="card-types">
                ${typesHTML}
            </div>
        </div>
    `;

    pokedexScreen.appendChild(card);
};

pokemonSearch.addEventListener('input', () => {
    const searchTerm = pokemonSearch.value.toLowerCase();

    const filteredPokemon = allPokemon.filter(pokemon => {
        const nameMatches = pokemon.name.toLowerCase().includes(searchTerm);
        const idMatches = pokemon.id.toString() === searchTerm;
        return nameMatches || idMatches;
    });

    displayPokemon(filteredPokemon);
});

const openModal = (id) => {
    const pokemon = allPokemon.find(p => p.id == id);
    
    if (!pokemon) return;

    modalName.textContent = pokemon.name;
    modalId.textContent = `#${pokemon.id.toString().padStart(3, '0')}`;
    modalImage.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
    
    modalHeight.textContent = `${(pokemon.height / 10).toFixed(1)}m`;
    modalWeight.textContent = `${(pokemon.weight / 10).toFixed(1)}kg`;

    modalTypes.innerHTML = pokemon.types.map(typeInfo => {
        const typeName = typeInfo.type.name;
        return `<span class="type ${typeName}">${typeName}</span>`;
    }).join('');

    modalStats.innerHTML = pokemon.stats.map(statInfo => {
        return `
            <li>
                <span class="stat-label">${statInfo.stat.name}:</span>
                <span class="stat-value">${statInfo.base_stat}</span>
            </li>
        `;
    }).join('');
    
    modalOverlay.classList.add('show');
};

const closeModal = () => {
    modalOverlay.classList.remove('show');
};

pokedexScreen.addEventListener('click', (e) => {
    const card = e.target.closest('.pokemon-card');
    
    if (card) {
        const pokemonId = card.getAttribute('data-id');
        openModal(pokemonId);
    }
});

modalCloseBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
        closeModal();
    }
});

fetchAllPokemon();