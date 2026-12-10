#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*79);
if(t==1){puts("2\n7 4");return 0;}
int q=t<4?200:10000;printf("%d\n",q);
for(int i=0;i<q;i++){long long a;if(t==2)a=i+1;else if(t==3)a=1000000000000000000LL-i;else if(t<6)a=r()%10000+1;else a=r()%1000000000000000000LL+1;printf("%lld ",a);}puts("");}
