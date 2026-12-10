#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*59);
if(t==1){puts("3\n220 284\n1184 1210\n100 200");return 0;}
long long am[][2]={{220,284},{1184,1210},{2620,2924},{5020,5564},{6232,6368},{10744,10856},{12285,14595},{17296,18416},{63020,76084},{66928,66992}};
if(t==2){puts("4\n1 2\n6 28\n284 220\n220 285");return 0;}
int q=10;printf("%d\n",q);
for(int i=0;i<q;i++){long long a,b;
 if(t<6&&i%2==0){a=am[(i+t)%10][0];b=am[(i+t)%10][1];if(r()%2)swap(a,b);}
 else if(t==9){a=999999999989LL;b=1;}
 else{a=r()%1000000000000LL+1;b=r()%1000000000000LL+1;if(a==b)b=a%999999999999LL+1;}
 printf("%lld %lld\n",a,b);}}
