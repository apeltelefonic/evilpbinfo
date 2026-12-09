#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,G;scanf("%d %d",&n,&G);std::vector<long long> d(G+1,0);for(int i=0;i<n;i++){int g;long long v;scanf("%d %lld",&g,&v);for(int c=G;c>=g;c--)d[c]=std::max(d[c],d[c-g]+v);}printf("%lld\n",d[G]);}
