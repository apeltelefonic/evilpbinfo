#include <cstdio>
#include <vector>
#include <algorithm>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int n;n=(int)rd();std::vector<std::pair<long long,long long>> v(n);for(auto&p:v)(p.second=rd(),p.first=rd());std::sort(v.begin(),v.end());long long e=-1;int c=0;for(auto&p:v)if(p.second>=e){c++;e=p.first;}printf("%d\n",c);}
