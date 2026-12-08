#include <cstdio>
#include <cstdlib>
#include <random>
#include <vector>
#include <algorithm>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*163);
 if(t==1){puts("8\n6 66 6 0 666 66 6 3");return 0;}
 int n = t<4?20:300000; printf("%d\n",n);
 if(t==4||t==9){ std::vector<int> a(1000001); for(int i=0;i<=1000000;i++) a[i]=i; std::shuffle(a.begin(),a.end(),r); for(int i=0;i<n;i++) printf("%d%c",a[i],i+1==n?'\n':' '); return 0; }
 int M = t<4?30:(t<7?1000000:400000);
 for(int i=0;i<n;i++){ int x = r()%(M+1); if(t==10) x = (i%2)?0:1000000; printf("%d%c",x,i+1==n?'\n':' '); } }
