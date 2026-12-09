#include <cstdio>
#include <vector>
#include <algorithm>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int n;n=(int)rd();std::vector<long long> t;for(int i=0;i<n;i++){long long x;x=rd();auto it=std::lower_bound(t.begin(),t.end(),x);if(it==t.end())t.push_back(x);else *it=x;}printf("%d\n",(int)t.size());}
