#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*73);
if(t==1){puts("3\n1\n8\n10");return 0;}
int q=t<4?100:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long n;if(t==2)n=i+1;else if(t==3){long long k=1414213562LL-i;n=k*(k+1)/2+(i%3)-1;}else if(t<6)n=r()%1000000+1;else n=r()%1000000000000000000LL+1;printf("%lld\n",n);}}
