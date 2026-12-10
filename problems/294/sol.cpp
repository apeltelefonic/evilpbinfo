#include <cstdio>
#include <vector>
#include <numeric>
#include <algorithm>
std::vector<int>p;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
bool un(int a,int b){a=f(a);b=f(b);if(a==b)return false;p[a]=b;return true;}
struct E{long long c;int a,b;bool operator<(const E&o)const{return c<o.c;}};

int main(){int n,k,m;scanf("%d %d %d",&n,&k,&m);p.resize(n+1);std::iota(p.begin(),p.end(),0);int comps=n;for(int i=0;i<k;i++){int x,y;scanf("%d %d",&x,&y);if(un(x,y))comps--;}
std::vector<E>e(m);for(auto&x:e)scanf("%d %d %lld",&x.a,&x.b,&x.c);std::sort(e.begin(),e.end());long long s=0;for(auto&x:e)if(un(x.a,x.b)){s+=x.c;comps--;}printf("%lld\n",comps==1?s:-1LL);}
