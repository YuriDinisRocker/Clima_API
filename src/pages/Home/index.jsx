import React, { useState, useEffect, useRef } from 'react'
import { GoogleMap, useJsApiLoader, Marker, Autocomplete } from '@react-google-maps/api'
import axios from "axios";

function Home() {

    const local = { lat: -25.3205650794357, lng: -49.2108729846552 }

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: '',
        language: 'pt-BR',
        libraries: ['places']
    })

    const [markerPosition, setMarkerPosition] = useState(local)
    const [clickPosition, setClickPosition] = useState(local)
    const [zoom, setZoom] = useState(15)
    const [clima, setClima] = useState(null)
    const [cidade, setCidade] = useState(null)
    const [loadingClima, setLoadingClima] = useState(false)
    const [pesqCidade, setPesqCidade] = useState();

    const autocompleteRef = useRef(null)

    useEffect(() => {
        async function buscarClima() {
            if (!clickPosition) return
            try {
                setLoadingClima(true)
                const req = `https://weather.googleapis.com/v1/currentConditions:lookup?key=&location.latitude=${clickPosition.lat}&location.longitude=${clickPosition.lng}`
                const { data } = await axios.get(req)
                setClima(data)
                const reqCidade = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${clickPosition.lat},${clickPosition.lng}&key=`;
                const dataCidade = await axios.get(reqCidade)
                setCidade(dataCidade.data.plus_code.compound_code)
                console.log(cidade)
                console.log(clima)
            } catch (error) {
                console.error("Erro ao buscar clima:", error)
                setClima(null)
            } finally {
                setLoadingClima(false)
            }
        }

        buscarClima()
    }, [clickPosition])


    const changeZoomCurrent = (event) => {
        if (event) {
            setZoom(event.getZoom())
        }
    }

    const getPositionClick = (event) => {
        const lat = event.latLng.lat()
        const lng = event.latLng.lng()
        const pos = { lat, lng }
        setClickPosition(pos)
    }

    const handlePlaceChanged = () => {
        const place = autocompleteRef.current.getPlace()
        if (place.geometry && place.geometry.location) {
            const lat = place.geometry.location.lat()
            const lng = place.geometry.location.lng()
            const pos = { lat, lng }
            setClickPosition(pos)
            setMarkerPosition(pos)
            setZoom(15)
        }
    }

    return (
        <>
            <div className="bg-gradient-to-b from-violet-700 to-violet-900 w-screen h-screen flex flex-row justify-around items-center">

                <div className="flex flex-col bg-white w-120 h-130 justify-start items-center rounded-2xl p-4 shadow-lg">

                    {isLoaded && (
                        <div className="mt-10 relative w-80 mb-4">
                            <Autocomplete
                                onLoad={(ref) => (autocompleteRef.current = ref)}
                                onPlaceChanged={handlePlaceChanged}
                            >
                                <div className="relative">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-violet-600"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M21 21l-4.35-4.35m1.1-5.4a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z"
                                        />
                                    </svg>
                                    <input
                                        type="text"
                                        placeholder="Buscar cidade..."
                                        className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all duration-300"
                                    />
                                </div>
                            </Autocomplete>
                        </div>
                    )}

                    {clickPosition ? (
                        <>
                            <h1 className="text-lg font-semibold mb-2">
                                Coordenada: {clickPosition.lat.toFixed(5)}, {clickPosition.lng.toFixed(5)}
                            </h1>

                            {loadingClima ? (
                                <p className="text-sm mt-2 text-gray-600">
                                    Carregando clima...
                                </p>
                            ) : clima ? (
                                <div className="mt-3 text-center flex flex-col justify-center items-center">
                                    <h1 className="text-xl">Cidade: {cidade?.substring(8) || ""}</h1>
                                    <div className="mt-10 bg-violet-500 w-50 h-35 rounded-xl flex justify-center items-center">
                                        <p className="text-xl text-black font-bold">
                                            Temperatura: <span className="text-5xl text-white font-bold">{clima.temperature?.degrees ?? "?"}<span className="text-red-700">°C</span></span>
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm mt-2 text-gray-600">
                                    Nenhum dado de clima.
                                </p>
                            )}
                        </>
                    ) : (
                        <h1 className="text-lg font-semibold mt-10 text-gray-600">
                            Clique no mapa ou busque uma cidade
                        </h1>
                    )}
                </div>

                
                <div className="bg-black w-200 h-130 rounded-2xl overflow-hidden flex justify-center items-center border-3">
                    {isLoaded ? (
                        <GoogleMap
                            mapContainerStyle={{ width: '100%', height: '100%' }}
                            center={markerPosition}
                            zoom={zoom}
                            onClick={getPositionClick}
                            onZoomChanged={changeZoomCurrent}
                        >
                            <Marker
                                position={clickPosition}
                                draggable={true}
                                onDragEnd={getPositionClick}
                            />
                        </GoogleMap>
                    ) : null}
                </div>
            </div>
        </>
    )
}

export default Home
