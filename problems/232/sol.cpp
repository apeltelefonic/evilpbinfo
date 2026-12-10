#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>g(n+1);for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);g[y].push_back(x);}
std::vector<int>c(n+1,-1);bool ok=true;for(int s=1;s<=n&&ok;s++)if(c[s]<0){std::vector<int>q{s};c[s]=0;for(size_t h=0;h<q.size();h++)for(int y:g[q[h]]){if(c[y]<0){c[y]=c[q[h]]^1;q.push_back(y);}else if(c[y]==c[q[h]])ok=false;}}puts(ok?"DA":"NU");}
