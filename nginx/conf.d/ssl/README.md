# SSL Certificate Setup

## Option 1: Let's Encrypt (Free)

```bash
# Install certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo certbot renew --dry-run



##Place your certificate files in this directory:

certificate.crt - Your SSL certificate
private.key - Your private key
ca-bundle.crt - Certificate authority bundle (optional)


##Option 3'/
# Generate self-signed certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout private.key -out certificate.crt \
  -subj "/C=KE/ST=Nairobi/L=Nairobi/O=Hospital/CN=localhost"




  
#### `Makefile`
```makefile
.PHONY: help setup dev prod test clean

help:
	@echo "Available commands:"
	@echo "  make setup    - Initial setup"
	@echo "  make dev      - Start development servers"
	@echo "  make prod     - Start production servers"
	@echo "  make test     - Run tests"
	@echo "  make clean    - Clean up containers and volumes"

setup:
	cp .env.example .env
	docker-compose pull

dev:
	docker-compose up

prod:
	docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

test:
	docker-compose exec backend python manage.py test
	docker-compose exec frontend npm test

clean:
	docker-compose down -v
	docker system prune -f

migrate:
	docker-compose exec backend python manage.py migrate

createsuperuser:
	docker-compose exec backend python manage.py createsuperuser

logs:
	docker-compose logs -f

build:
	docker-compose build --no-cache