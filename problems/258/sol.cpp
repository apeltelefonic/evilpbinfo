#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<std::pair<long long,long long>>v(n);for(auto&p:v)scanf("%lld %lld",&p.second,&p.first);std::sort(v.begin(),v.end());
long long last=-3e9;int c=0;for(auto&p:v)if(p.second>last){last=p.first;c++;}printf("%d\n",c);}
