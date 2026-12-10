#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p,sz;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
bool un(int a,int b){a=f(a);b=f(b);if(a==b)return false;if(sz[a]<sz[b])std::swap(a,b);p[b]=a;sz[a]+=sz[b];return true;}
void init(int n){p.resize(n+1);std::iota(p.begin(),p.end(),0);sz.assign(n+1,1);}

int main(){int n,m;scanf("%d %d",&n,&m);init(n);int ans=0;for(int i=1;i<=m;i++){int x,y;scanf("%d %d",&x,&y);if(!ans&&!un(x,y))ans=i;}printf("%d\n",ans);}
