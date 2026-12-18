import React, { useEffect, useState } from 'react'
import './Player.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'
import { useParams, useNavigate } from 'react-router-dom'
import { getMovieVideos } from '../../api'

const Player = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [apiData,setApiData]=useState({
    name : "",
    key: "",
    published_at : "",
    type : ""
  })

  useEffect(() => {
    getMovieVideos(id)
      .then(res => { if (res.results.length) setApiData(res.results[0]) })
      .catch(err => console.error(err));
  }, [id])

  return (
    <div className='Player'>
      <img src={back_arrow_icon} alt="back" onClick={() => navigate(-1)} style={{ cursor: 'pointer' }} />
      <iframe width='90%' height='90%'
      src={`https://www.youtube.com/embed/${apiData.key}`} title='trailer' frameBorder="0" allowFullScreen></iframe>
      <div className="player-info">
        <p>{apiData.published_at.slice(0,10)}</p>
          <p>{apiData.name}</p>
            <p>{apiData.type}</p>
      </div>
    </div>
  )
}

export default Player
