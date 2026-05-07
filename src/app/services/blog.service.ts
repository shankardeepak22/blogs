import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BlogPost } from '../models/blog-post.model';

@Injectable({ providedIn: 'root' })
export class BlogService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getPublishedPosts(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.api}/posts`);
  }

  getPostBySlug(slug: string): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${this.api}/posts/${slug}`);
  }
}
