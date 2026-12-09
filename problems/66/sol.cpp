#include <cstdio>
void red(unsigned long long n){printf("%llu",n);if(n<10){printf("\n");return;}unsigned long long s=0;while(n){s+=n%10;n/=10;}printf(" ");red(s);}
int main(){unsigned long long n;scanf("%llu",&n);red(n);}
