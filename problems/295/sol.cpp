#include <cstdio>
#include <vector>
#include <numeric>
#include <algorithm>
std::vector<int>p;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
bool un(int a,int b){a=f(a);b=f(b);if(a==b)return false;p[a]=b;return true;}
struct E{long long c;int a,b;bool operator<(const E&o)const{return c<o.c;}};

int main(){int n,m,s,t;scanf("%d %d %d %d",&n,&m,&s,&t);std::vector<E>e(m);for(auto&x:e)scanf("%d %d %lld",&x.a,&x.b,&x.c);if(s==t){puts("0");return 0;}std::sort(e.begin(),e.end());p.resize(n+1);std::iota(p.begin(),p.end(),0);
for(auto&x:e){un(x.a,x.b);if(f(s)==f(t)){printf("%lld\n",x.c);return 0;}}puts("-1");}
