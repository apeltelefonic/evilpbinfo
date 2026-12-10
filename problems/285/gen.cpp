#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*881);
if(t==1){puts("2\n4 2 6\n2 1 4");return 0;}
int q=t<4?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++){unsigned long long m=t==2?r()%20+1:t==3?1:r()%1000000000000000000ULL+1;if(t==8)m=1000000000000000000ULL;if(t==9)m=999999999999999989ULL;
 unsigned long long a=r()%m,b=r()%m;if(t==5||t==6){unsigned long long g=r()%1000+1;m=m/g*g;if(m==0)m=g;a=r()%(m/g)*g;b=r()%(m/g)*g;if(t==6&&m>1)b=(b+1)%m;}printf("%llu %llu %llu\n",a,b,m);}}
