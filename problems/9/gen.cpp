#include <cstdio>
#include <random>
#include <cstdlib>
#include <string>
#include <vector>
#include <queue>
using namespace std;
int solve(int n,int m,vector<string>&g){ const int INF=1e9; vector<int> F(n*m,INF),D(n*m,INF); queue<int> q; int S=-1,E=-1;
 for(int i=0;i<n;i++) for(int j=0;j<m;j++){ char ch=g[i][j]; if(ch=='F'){F[i*m+j]=0;q.push(i*m+j);} if(ch=='S')S=i*m+j; if(ch=='E')E=i*m+j; }
 int dx[]={1,-1,0,0},dy[]={0,0,1,-1};
 while(!q.empty()){int u=q.front();q.pop();int x=u/m,y=u%m;for(int k=0;k<4;k++){int a=x+dx[k],b=y+dy[k];if(a<0||b<0||a>=n||b>=m||g[a][b]=='#')continue;int w=a*m+b;if(F[w]>F[u]+1){F[w]=F[u]+1;q.push(w);}}}
 D[S]=0;q.push(S);
 while(!q.empty()){int u=q.front();q.pop();int x=u/m,y=u%m;for(int k=0;k<4;k++){int a=x+dx[k],b=y+dy[k];if(a<0||b<0||a>=n||b>=m||g[a][b]=='#')continue;int w=a*m+b;int t=D[u]+1;if(D[w]!=INF||t>=F[w])continue;D[w]=t;q.push(w);}}
 return D[E]==INF?-1:D[E]; }
int main(int c,char**v){ int t=atoi(v[1]); mt19937 r(t*666);
 if(t==1){puts("5 6\nS..#..\n.#....\n.#.F..\n...#.E\n##....");return 0;}
 int n,m; if(t<4){n=8;m=10;} else if(t<7){n=100;m=120;} else {n=1000;m=1000;}
 bool wantEscape = !(t==3||t==5||t==6);   // testele 3, 5, 6: ARZI permis/dorit
 int wall = (t==6)?35:22; int fires = (t==10)?0:(t%2==0?3:1);
 vector<string> g;
 for(int tries=0;tries<500;tries++){
  g.assign(n,string(m,'.'));
  for(auto&s:g) for(auto&ch:s) if((int)(r()%100)<wall) ch='#';
  int sx=1+r()%max(1,n/6), sy=1+r()%max(1,m/6); g[sx][sy]='S';
  int ex=n-1-r()%max(1,n/6), ey=m-1-r()%max(1,m/6); if(ex==sx&&ey==sy) continue; g[ex][ey]='E';
  for(int i=0;i<fires;i++){ int a,b; if(wantEscape){ a=r()%(sx+1); b=r()%(sy+1); } else { a=r()%n; b=r()%m; }
    if(g[a][b]=='S'||g[a][b]=='E') continue; g[a][b]='F'; }
  int ans=solve(n,m,g);
  if(wantEscape ? ans>=0 : (t==5 ? ans<0 : true)) break;
 }
 printf("%d %d\n",n,m); for(auto&s:g) printf("%s\n",s.c_str()); }
